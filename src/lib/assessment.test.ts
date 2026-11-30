import { describe, expect, it } from "vitest";

import { assessmentDataOf, isAssessmentKind, optionKeyOf, resumeIndex } from "./assessment";

describe("evaluations for the views", () => {
  const response = {
    type: "pretest",
    submitted: false,
    answered: 1,
    total: 2,
    score: null,
    questions: [
      {
        key: "q1",
        prompt: "¿Primera?",
        options: [
          { key: "x", label: "Uno" },
          { key: "y", label: "Dos" },
          { key: "z", label: "Tres" },
        ],
        selected_option_key: "z",
      },
      { key: "q2", prompt: "¿Segunda?", options: [{ key: "x", label: "Uno" }], selected_option_key: null },
    ],
  };

  it("shows the prompts and labels as they come and keeps the saved answers as letters", () => {
    const data = assessmentDataOf("s-1", "pretest", response);
    expect(data.questions[0]).toEqual({
      key: "q1",
      title: "¿Primera?",
      short: "¿Primera?",
      options: [
        { key: "x", text: "Uno", short: "Uno" },
        { key: "y", text: "Dos", short: "Dos" },
        { key: "z", text: "Tres", short: "Tres" },
      ],
    });
    expect(data.answers).toEqual(["C", undefined]);
    expect(optionKeyOf(data.questions[0], "B")).toBe("y");
    expect(optionKeyOf(data.questions[1], "D")).toBeUndefined();
  });

  it("resumes at the first unanswered question", () => {
    expect(resumeIndex(["A", undefined, "B"])).toBe(1);
    expect(resumeIndex(["A", "B"])).toBe(1);
    expect(resumeIndex([])).toBe(0);
  });

  it("knows the four kinds of evaluation", () => {
    expect(["pretest", "posttest", "transfer", "causal"].every(isAssessmentKind)).toBe(true);
    expect(isAssessmentKind("exam")).toBe(false);
  });
});
