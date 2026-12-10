# 3D maps (terrain and trackside objects from Blender)

A custom track can carry a 3D map: one `.glb` file with hilly ground, trees, rocks and anything else around the circuit.
The cars drive over the hills (they rise, dip and tilt with the ground, and roll faster downhill) and bounce off solid
objects. The game still paints the road, kerbs, sand and grass onto your terrain, so you only model the land.

Try it with `sample-hills.glb` in this folder: open the track editor, press **Load 3D map (.glb)**, pick the file,
then **SAVE & RACE**.

## Naming: what each object does

The game sorts objects by the name you give them in Blender's Outliner (upper or lower case, anything after the prefix):

| Name starts with | What it is |
| --- | --- |
| `terrain` (or `ground`) | The ground the cars drive on. Its own material is replaced by the painted circuit. |
| `solid` | A solid object, drawn as you made it. Cars bounce off it. Use one object per tree or rock (`solid_tree.001`, `solid_tree.002`...). |
| `collider` | Solid but invisible: an invisible wall, or a simple box standing in for a detailed prop. |
| anything else | Scenery: drawn, but cars drive through it. |

The collision outline of a solid object is the shape of its lowest 1.5 m seen from above. For a tree that is the trunk,
not the leaves. If an object needs a different outline, set it as scenery and add a `collider` box where it should block.

## Size and position

- 1 Blender metre = 8 game units. A car is about 4 m long and the road is 14 m wide.
- The middle of the map is Blender's origin. +X is right (east) and +Y is up the screen (north), as seen in Blender's top view (numpad 7).
- Map sizes in the editor: **Normal** 150 x 100 m (X from -75 to 75, Y from -50 to 50), **Large** 225 x 150 m, **Huge** 300 x 200 m.
- Any heights work; height 0 has no special meaning. Keep slopes under about 20 degrees where the road will go, or cars will struggle uphill.
- Terrain outside the map is still drawn, so you can model hills beyond the edge as a backdrop.

## Exporting from Blender

1. Apply scale and rotation on your objects (Ctrl+A > All Transforms) so the sizes come out right.
2. File > Export > glTF 2.0 (.glb/.gltf).
3. Format: **glTF Binary (.glb)**. Under Include, leave Punctual Lights and Cameras off (the game uses its own).
4. Under Transform, keep **+Y Up** ticked (the default).
5. Under Data > Compression, leave **Draco off**; the game can't read compressed meshes.
6. Keep the file small: a terrain of 10,000 to 50,000 triangles is plenty (use a Decimate modifier on dense sculpts).

Then in the game: Track editor > **Load 3D map (.glb)**. The map shows shaded under the track so you can place your
points along valleys and over hills, and the note under the button says how high the hills are and how many solid objects it found. Press **Save**.
Draw the road where there are no solid objects, or the CPU cars will keep running into them.

## Good to know

- The map is stored in this browser (IndexedDB), not in the track code. To share a track with a map, send the track code and the `.glb` file.
- A map with any trees or other objects of its own replaces the game's generated trees. A map with only terrain keeps them.
- To change the map, load the new file again and save. **Remove 3D map** makes the track flat again.
- `tools/make-sample-map.ps1` builds `sample-hills.glb` and shows the layout in code.
