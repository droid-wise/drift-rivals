# 3D maps (terrain and trackside objects from Blender)

A custom track can carry a 3D map: one `.glb` file with hilly ground, trees, rocks and anything else around the circuit.
The cars drive over the hills (they rise, dip and tilt with the ground, and roll faster downhill) and bounce off solid
objects. The game still paints the road, kerbs, sand and grass onto your terrain, so you only model the land.
You can also draw the circuit itself in Blender as a curve named `track`.

Try it with `sample-hills.glb` in this folder: open the track editor, press **Load 3D map (.glb)**, pick the file,
then **SAVE & RACE**.

## Naming: what each object does

The game sorts objects by the name you give them in Blender's Outliner (upper or lower case, anything after the prefix):

| Name starts with | What it is |
| --- | --- |
| `terrain` (or `ground`) | The ground the cars drive on. Its own material is replaced by the painted circuit. |
| `solid` | A solid object, drawn as you made it. Cars bounce off it. Use one object per tree or rock (`solid_tree.001`, `solid_tree.002`...). |
| `track` | The circuit: a curve (or a loop of mesh edges) along the middle of the road. Not drawn; it becomes the track's points in the editor. |
| `collider` | Solid but invisible: an invisible wall, or a simple box standing in for a detailed prop. |
| anything else | Scenery: drawn, but cars drive through it. |

The collision outline of a solid object is the shape of its lowest 1.5 m seen from above. For a tree that is the trunk,
not the leaves. If an object needs a different outline, set it as scenery and add a `collider` box where it should block.

## Drawing the track in Blender

1. Add a Bezier or NURBS curve (Add > Curve) and shape it along the middle of the road, seen from the top view. Close it into a loop (Alt+C).
2. Name it `track`. Leave it without bevel or depth: it only needs to be a line.
3. The start line is near the curve's first point and the cars drive in the curve's direction. To flip it, use Segments > Switch Direction in Edit Mode.
4. Height doesn't matter: the road always lies on the terrain. Keep the road about 11 m or more from the map edge, and parts of the road about 22 m apart, as the editor does.
5. When exporting, tick **Data > Mesh > Loose Edges** so the curve is saved as a line.

When you load the map, the editor turns the curve into up to 120 track points, picks the smallest map size that fits it
and shows it. You can then fix things in the editor as usual: drag points, add overpasses with the Crossings tool, add
oil. **Use track from 3D map** puts the Blender track back if you want to start over. Without a `track` object, you
draw the road in the editor as before.

## Size and position

- 1 Blender metre = 8 game units. A car is about 4 m long and the road is 14 m wide.
- The middle of the map is Blender's origin. +X is right (east) and +Y is up the screen (north), as seen in Blender's top view (numpad 7).
- Map sizes in the editor: **Normal** 150 x 100 m (X from -75 to 75, Y from -50 to 50), **Large** 225 x 150 m, **Huge** 300 x 200 m, **Giant** 450 x 300 m, **Vast** 750 x 500 m and **Epic** 1050 x 700 m. On maps bigger than Huge the 3D view follows the cars and a minimap shows the whole circuit.
- Any heights work; height 0 has no special meaning. Keep slopes under about 20 degrees where the road will go, or cars will struggle uphill.
- Terrain outside the map is still drawn, so you can model hills beyond the edge as a backdrop.

## Exporting from Blender

1. Apply scale and rotation on your objects (Ctrl+A > All Transforms) so the sizes come out right.
2. File > Export > glTF 2.0 (.glb/.gltf).
3. Format: **glTF Binary (.glb)**. Under Include, leave Punctual Lights and Cameras off (the game uses its own).
4. Under Transform, keep **+Y Up** ticked (the default).
5. Under Data > Compression, leave **Draco off**; the game can't read compressed meshes.
6. If the map has a `track` curve, tick Data > Mesh > **Loose Edges** (see above).
7. Keep the file small: a terrain of 10,000 to 50,000 triangles is plenty (use a Decimate modifier on dense sculpts).

Then in the game: Track editor > **Load 3D map (.glb)**. The map shows shaded under the track so you can place your
points along valleys and over hills, and the note under the button says how high the hills are and how many solid objects it found. Press **Save**.
Draw the road where there are no solid objects, or the CPU cars will keep running into them.

## Good to know

- The map is stored in this browser (IndexedDB), not in the track code. To share a track with a map, send the track code and the `.glb` file.
- A map with any trees or other objects of its own replaces the game's generated trees. A map with only terrain keeps them, in the style of the terrain picked in the editor. The terrain choice also colours the painted ground.
- To change the map, load the new file again and save. **Remove 3D map** makes the ground flat again, apart from any heights and banking set in the editor. While a track has a 3D map, its heights come only from the map.
- `tools/make-sample-map.ps1` builds `sample-hills.glb` and shows the layout in code.
