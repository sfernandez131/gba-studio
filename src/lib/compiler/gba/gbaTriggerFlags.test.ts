import {
  compileSceneTriggers,
  PrecompiledScene,
  PrecompiledSceneEventPtrs,
} from "lib/compiler/generateGBVMData";
import { triggerScriptFlags } from "./gbaTriggerFlags";

const event = { id: "e", command: "EVENT_TEST" };

const trigger = (
  symbol: string,
  script: unknown[],
  leaveScript: unknown[],
) => ({
  symbol,
  name: symbol,
  x: 1,
  y: 2,
  width: 3,
  height: 4,
  script,
  leaveScript,
});

// The real generator's output, so a change to its format fails here.
const triggersFile = (
  triggers: ReturnType<typeof trigger>[],
  hasScript: (symbol: string) => boolean = () => true,
) =>
  compileSceneTriggers(
    {
      symbol: "scene_1",
      name: "Scene",
      triggers,
    } as unknown as PrecompiledScene,
    0,
    {
      eventPtrs: [
        {
          triggers: triggers.map((t) =>
            hasScript(t.symbol) ? `${t.symbol}_interact` : null,
          ),
        },
      ] as unknown as PrecompiledSceneEventPtrs[],
    },
  );

describe("triggerScriptFlags", () => {
  test("enter is 1, leave is 2, both is 3 (gbvm's TRIGGER_HAS_*)", () => {
    const flags = triggerScriptFlags(
      triggersFile([
        trigger("trigger_enter", [event], []),
        trigger("trigger_leave", [], [event]),
        trigger("trigger_both", [event], [event]),
      ]),
    );
    expect([...flags]).toEqual([
      ["trigger_enter_interact", 1],
      ["trigger_leave_interact", 2],
      ["trigger_both_interact", 3],
    ]);
  });

  test("a trigger with no compiled script has no entry, and shifts no other", () => {
    const flags = triggerScriptFlags(
      triggersFile(
        [
          trigger("trigger_commented", [event], []),
          trigger("trigger_leave", [], [event]),
        ],
        (symbol) => symbol !== "trigger_commented",
      ),
    );
    expect([...flags]).toEqual([["trigger_leave_interact", 2]]);
  });

  test("a scene with no triggers file", () => {
    expect(triggerScriptFlags("").size).toBe(0);
  });
});
