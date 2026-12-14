const panel = document.querySelector('#onlinePanel');
const find = id => panel.querySelector('#' + id);
const game = window.driftGame;
const sdkBase = 'https://www.gstatic.com/firebasejs/12.6.0/';
const nicknamePattern = /^[a-zA-Z0-9_-]{3,16}$/;
const roomPattern = /^[-_a-zA-Z0-9]{20}$/;
const notify = text => { find('onlineStatus').textContent = text; };

let auth, db, identity, data, connecting;
let profile = null;
let room = null;
let serverOffset = 0;

function connect() {
  if (connecting) return connecting;
  connecting = (async () => {
    const [appSdk, authSdk, databaseSdk, configResponse] = await Promise.all([
      import(sdkBase + 'firebase-app.js'),
      import(sdkBase + 'firebase-auth.js'),
      import(sdkBase + 'firebase-database.js'),
      fetch('./firebase-web.json'),
    ]);
    if (!configResponse.ok) throw new Error('Firebase configuration is unavailable.');
    const app = appSdk.initializeApp(await configResponse.json());
    identity = authSdk;
    data = databaseSdk;
    auth = identity.getAuth(app);
    db = data.getDatabase(app);
    data.onValue(path('.info/serverTimeOffset'), snapshot => { serverOffset = snapshot.val() || 0; });
    identity.onIdTokenChanged(auth, () => run(refreshAccount));
    await auth.authStateReady();
  })().catch(error => { connecting = null; throw error; });
  return connecting;
}

const path = key => data.ref(db, key);
const clock = () => Date.now() + serverOffset;
function run(action) {
  return Promise.resolve().then(action).catch(error => {
    const messages = {
      'auth/invalid-credential': 'Email or password is incorrect.',
      'auth/email-already-in-use': 'An account already uses this email.',
      'auth/weak-password': 'Use a password with at least six characters.',
      PERMISSION_DENIED: 'Firebase denied access. Check your verification and room status.',
    };
    notify(messages[error.code] || error.message || 'Online request failed.');
  });
}

async function refreshAccount() {
  const user = auth.currentUser;
  const verified = !!user?.emailVerified;
  const saved = verified ? (await data.get(path('profiles/' + user.uid))).val() : null;
  if (auth.currentUser !== user) return;
  profile = saved;
  find('signInForm').hidden = !!user;
  find('verifyControls').hidden = !user || verified;
  find('nicknameForm').hidden = !verified || !!profile;
  find('signOut').hidden = !user;
  find('onlineModes').hidden = !profile;
  notify(profile ? 'Signed in as ' + profile.nickname : verified ? 'Choose your public nickname.' :
    user ? 'Check your inbox, then confirm your email below.' : 'Sign in to race and post times.');
}

find('signInForm').addEventListener('submit', event => {
  event.preventDefault();
  const { email, password } = event.currentTarget.elements;
  const register = event.submitter?.value === 'register';
  run(async () => {
    await connect();
    if (register) {
      const credential = await identity.createUserWithEmailAndPassword(auth, email.value, password.value);
      await identity.sendEmailVerification(credential.user);
    } else {
      await identity.signInWithEmailAndPassword(auth, email.value, password.value);
    }
    password.value = '';
  });
});

find('verifyEmail').addEventListener('click', () => run(async () => {
  await identity.reload(auth.currentUser);
  if (auth.currentUser.emailVerified) await auth.currentUser.getIdToken(true);
  await refreshAccount();
}));
find('resendEmail').addEventListener('click', () => run(async () => {
  await identity.sendEmailVerification(auth.currentUser);
  notify('Verification email sent.');
}));
find('resetPassword').addEventListener('click', () => run(async () => {
  await connect();
  const email = find('signInForm').elements.email;
  if (!email.value || !email.reportValidity()) throw new Error('Enter your email address first.');
  await identity.sendPasswordResetEmail(auth, email.value);
  notify('If this email has an account, a reset link has been sent.');
}));
find('signOut').addEventListener('click', () => run(async () => {
  await leaveRoom();
  await identity.signOut(auth);
}));
find('nicknameForm').addEventListener('submit', event => {
  event.preventDefault();
  const nickname = event.currentTarget.elements.nickname.value.trim();
  run(async () => {
    if (!nicknamePattern.test(nickname)) throw new Error('Use 3–16 letters, numbers, hyphens or underscores.');
    const { uid } = auth.currentUser;
    const key = nickname.toLowerCase();
    const claim = await data.runTransaction(path('nicknames/' + key), current => {
      if (current === null || current === uid) return uid;
    }, { applyLocally: false });
    if (!claim.committed) throw new Error('That nickname is already taken.');
    await data.set(path('profiles/' + uid), { nickname, key });
    await refreshAccount();
  });
});

const circuit = find('onlineTrack');
const leaderboardCircuit = find('leaderboardTrack');
const soloLaps = find('soloLaps');
const soloLapsKey = 'driftRivalsSoloLaps';
let savedSoloLaps = 3;
try {
  const laps = Number(localStorage.getItem(soloLapsKey));
  if (Number.isInteger(laps) && laps >= 1 && laps <= 99) savedSoloLaps = laps;
} catch { /* Storage may be disabled. */ }
soloLaps.value = savedSoloLaps;
function saveSoloLaps() {
  if (!soloLaps.validity.valid) return savedSoloLaps;
  savedSoloLaps = soloLaps.valueAsNumber;
  try { localStorage.setItem(soloLapsKey, String(savedSoloLaps)); } catch { /* Keep the in-memory value. */ }
  return savedSoloLaps;
}
soloLaps.addEventListener('change', saveSoloLaps);
for (const track of game.tracks) {
  circuit.add(new Option(track.name, track.id));
  leaderboardCircuit.add(new Option(track.name, track.id));
}
const selectedTrack = () => Number(circuit.value);
const formatTime = ms => {
  const seconds = ms / 1000;
  return Math.floor(seconds / 60) + ':' + (seconds % 60).toFixed(3).padStart(6, '0');
};

const topTimes = (track, limit) =>
  data.get(data.query(path('leaderboards/v1/' + track), data.orderByChild('ms'), data.limitToFirst(limit)));

async function readGhost(track, uid, expectedMs) {
  const saved = (await data.get(path('ghosts/v1/' + track + '/' + uid))).val();
  if (!saved || !Number.isFinite(saved.ms) || saved.ms <= 0 ||
      (expectedMs !== undefined && saved.ms !== expectedMs)) return null;
  let frames;
  try { frames = JSON.parse(saved.frames); } catch { return null; }
  if (!Array.isArray(frames) || frames.length < 9 || frames.length > 36000 ||
      frames.length % 3 || !frames.every(Number.isFinite)) return null;
  const look = Number.isInteger(saved.look) && saved.look >= 0 && saved.look <= 4 ? saved.look : 1;
  return { t: saved.ms / 1000, f: frames, fly: saved.fly === true, look, paint: null };
}

async function soloGhost(track, uid) {
  const own = await readGhost(track, uid);
  if (own) return own;
  const leaders = [];
  (await topTimes(track, 10)).forEach(entry => { if (entry.key !== uid) leaders.push(entry); });
  for (const entry of leaders) {
    const ghost = await readGhost(track, entry.key, entry.val().ms);
    if (ghost) return ghost;
  }
  return null;
}

async function showLeaderboard() {
  const track = Number(leaderboardCircuit.value);
  const snapshot = await topTimes(track, 10);
  if (track !== Number(leaderboardCircuit.value)) return;
  const list = find('onlineTimes');
  list.replaceChildren();
  snapshot.forEach(entry => {
    const { nickname, ms } = entry.val();
    const row = document.createElement('li');
    row.append(nickname + ' · ' + formatTime(ms) + ' ');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Race ghost';
    button.addEventListener('click', () => run(async () => {
      if (room) throw new Error('Leave the current room before racing a ghost.');
      const ghost = await readGhost(track, entry.key, ms);
      if (!ghost) throw new Error('This ghost is unavailable. Refresh the leaderboard.');
      launch({ track, mode: 'time', laps: saveSoloLaps(), nickname: profile.nickname, ghost });
    }));
    row.append(button);
    list.append(row);
  });
  if (!list.children.length) list.append(Object.assign(document.createElement('li'), { textContent: 'No times yet.' }));
}

async function publishLap(result) {
  if (!profile || !auth.currentUser?.emailVerified || result.frames.length < 9) return;
  const { uid } = auth.currentUser;
  const suffix = 'v1/' + result.track + '/' + uid;
  const record = { nickname: profile.nickname, ms: Math.round(result.seconds * 1000) };
  const recordRef = path('leaderboards/' + suffix);
  const update = await data.runTransaction(recordRef, current => {
    if (!current || record.ms < current.ms) return record;
  }, { applyLocally: false });
  if (!update.committed) return;
  await data.runTransaction(path('ghosts/' + suffix), current => {
    if (!current || record.ms < current.ms) return {
      ms: record.ms, frames: JSON.stringify(result.frames), fly: result.fly, look: result.look,
    };
  }, { applyLocally: false });
}

function launch(options) {
  if (!game.startOnline(options)) throw new Error('Return to race setup before starting an online race.');
  document.querySelector('#raceScreen').scrollIntoView({ block: 'nearest' });
}

function watchRoom(code, meta, host) {
  const active = { code, meta, host, guest: null, started: false, unsubscribers: [], cleanup: null };
  room = active;
  find('roomCode').value = code;
  find('roomControls').hidden = false;
  find('roomSetup').hidden = true;
  find('startRoom').hidden = !host;
  find('startRoom').disabled = true;
  notify(host ? 'Share this room code with another player.' : 'Waiting for the host to start.');
  const watch = (key, change) => active.unsubscribers.push(data.onValue(path(key), snapshot => {
    if (room === active) change(snapshot.val());
  }, error => run(() => { throw error; })));
  watch('rooms/' + code + '/guest', guest => {
    active.guest = guest;
    if (host && !active.started) find('startRoom').disabled = !guest;
    if (!guest && active.started && host) endMatch('The other player left.');
    maybeStart(active);
  });
  watch('rooms/' + code + '/meta', value => {
    if (!value) { endMatch('The room was closed.'); return; }
    active.meta = value;
    maybeStart(active);
  });
  return active;
}

async function maybeStart(active) {
  const { code, meta, guest, host } = active;
  if (!guest || !meta.startAt || active.started) return;
  active.started = true;
  const peer = host ? guest : meta.host;
  try {
    const snapshot = await data.get(path('profiles/' + peer));
    if (room !== active) return;
    const ownPose = path('poses/' + code + '/' + auth.currentUser.uid);
    active.pose = ownPose;
    active.poseCleanup = data.onDisconnect(ownPose);
    await active.poseCleanup.remove();
    if (room !== active) return;
    launch({ track: meta.track, mode: meta.mode, laps: meta.laps, nickname: profile.nickname,
      peerName: snapshot.val()?.nickname || 'Rival', slot: host ? 0 : 1,
      countdown: Math.max(0.01, (meta.startAt - clock()) / 1000) });
    active.unsubscribers.push(data.onValue(path('poses/' + code + '/' + peer), snap => {
      if (room === active && snap.exists()) game.remotePose(snap.val());
    }, error => run(() => { throw error; })));
  } catch (error) {
    await endMatch(error.message);
  }
}

async function leaveRoom() {
  const active = room;
  if (!active) return;
  room = null;
  find('roomControls').hidden = true;
  find('roomSetup').hidden = false;
  for (const off of active.unsubscribers) off();
  if (active.pose) {
    await data.remove(active.pose).catch(() => {});
    await active.poseCleanup?.cancel().catch(() => {});
  }
  await data.remove(path('rooms/' + active.code + (active.host ? '' : '/guest')));
  await active.cleanup?.cancel();
}

async function endMatch(text) {
  await run(leaveRoom);
  game.leaveOnline();
  notify(text);
}

window.addEventListener('drift-open-online', () => run(connect));
if (!panel.hidden) run(connect);
find('loadTimes').addEventListener('click', () => run(showLeaderboard));
leaderboardCircuit.addEventListener('change', () => find('onlineTimes').replaceChildren());
find('soloTimeForm').addEventListener('submit', event => {
  event.preventDefault();
  const button = find('soloTime');
  if (button.disabled) return;
  run(async () => {
    if (room) throw new Error('Leave the current room first.');
    const user = auth.currentUser;
    const track = selectedTrack();
    const laps = saveSoloLaps();
    button.disabled = true;
    try {
      const ghost = await soloGhost(track, user.uid).catch(() => null);
      if (auth.currentUser !== user || panel.hidden || find('onlineRacing').hidden) return;
      if (room) throw new Error('Leave the current room first.');
      launch({ track, mode: 'time', laps, nickname: profile.nickname, ghost });
    } finally {
      button.disabled = false;
    }
  });
});
find('createRoom').addEventListener('click', () => run(async () => {
  if (room) throw new Error('Leave the current room first.');
  const ref = data.push(path('rooms'));
  const meta = { host: auth.currentUser.uid, track: selectedTrack(),
    mode: find('onlineMode').value, laps: 3, created: Math.round(clock()) };
  await data.set(data.child(ref, 'meta'), meta);
  const active = watchRoom(ref.key, meta, true);
  active.cleanup = data.onDisconnect(ref);
  await active.cleanup.remove();
}));
find('joinRoomForm').addEventListener('submit', event => {
  event.preventDefault();
  run(async () => {
  if (room) throw new Error('Leave the current room first.');
  const code = find('joinCode').value.trim();
  if (!roomPattern.test(code)) throw new Error('Enter the 20-character room code.');
  const meta = (await data.get(path('rooms/' + code + '/meta'))).val();
  if (!meta || meta.startAt || clock() - meta.created > 3600000) throw new Error('This room is unavailable.');
  const result = await data.runTransaction(path('rooms/' + code + '/guest'), current => {
    if (current === null) return auth.currentUser.uid;
  }, { applyLocally: false });
  if (!result.committed) throw new Error('The room already has two players.');
  const active = watchRoom(code, meta, false);
  active.cleanup = data.onDisconnect(path('rooms/' + code + '/guest'));
  await active.cleanup.remove();
  });
});
find('startRoom').addEventListener('click', () => run(async () => {
  if (!room?.host || !room.guest || room.meta.startAt) return;
  find('startRoom').disabled = true;
  await data.set(path('rooms/' + room.code + '/meta/startAt'), Math.round(clock() + 4000));
}));
find('leaveRoom').addEventListener('click', () => endMatch('Room left.'));
find('copyRoom').addEventListener('click', () => run(async () => {
  await navigator.clipboard.writeText(find('roomCode').value);
  notify('Room code copied.');
}));
window.addEventListener('drift-online-pose', event => {
  if (!room?.pose) return;
  const active = room;
  // Only one pending write, so a disconnected tab never queues a flood of updates.
  if (active.sending) { active.queuedPose = event.detail; return; }
  const send = pose => {
    active.sending = true;
    data.set(active.pose, pose).then(() => {
      active.sending = false;
      const queued = active.queuedPose;
      active.queuedPose = null;
      if (room === active && queued) send(queued);
    }).catch(error => {
      active.sending = false;
      if (room === active) endMatch(error.message);
    });
  };
  send(event.detail);
});
window.addEventListener('drift-online-lap', event => run(() => publishLap(event.detail)));
window.addEventListener('drift-online-exit', () => run(leaveRoom));
