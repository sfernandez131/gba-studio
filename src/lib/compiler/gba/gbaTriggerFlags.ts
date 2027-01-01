/**
 * Which scripts each trigger has - gbvm's TRIGGER_HAS_ENTER_SCRIPT / _LEAVE_SCRIPT.
 *
 * compileData compiles a trigger's enter and leave scripts into one. With both, it branches
 * on the thread argument (1 = enter, 2 = leave). With only one, it drops the branch, so the
 * script runs whatever the argument: the engine must know which one it has, or a trigger
 * with only a leave script runs it on entering.
 *
 * This reads the flags from the scene's compiled `<scene>_triggers.c`, the file the GB
 * build compiles, rather than from the project: there, a trigger made from a prefab has the
 * prefab's scripts, which the project's own copy of the trigger doesn't.
 */
export const GBA_TRIGGER_HAS_ENTER = 1;
export const GBA_TRIGGER_HAS_LEAVE = 2;

/** Flags by script name (`<trigger symbol>_interact`), for one scene's triggers file. */
export const triggerScriptFlags = (
  sceneTriggersC: string,
): Map<string, number> => {
  const flags = new Map<string, number>();
  for (const m of sceneTriggersC.matchAll(
    /\.script = TO_FAR_PTR_T\((\w+)\),\s*\.script_flags = ([^,\n}]*)/g,
  )) {
    flags.set(
      m[1],
      (/\bTRIGGER_HAS_ENTER_SCRIPT\b/.test(m[2]) ? GBA_TRIGGER_HAS_ENTER : 0) |
        (/\bTRIGGER_HAS_LEAVE_SCRIPT\b/.test(m[2]) ? GBA_TRIGGER_HAS_LEAVE : 0),
    );
  }
  return flags;
};
