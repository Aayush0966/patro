A set builder takes the current film and returns a set or a promise for it.
The player calls update(time, dt) for live motion, do.hit(index) once per
interaction, and do.run(set, progress, completedIndices) for continuous
animation. A set may expose do.targets as scene nodes for spatial input.
On seeking, the player reconstructs progress without replaying hit effects.
Set instances belong only to one open dialog.
