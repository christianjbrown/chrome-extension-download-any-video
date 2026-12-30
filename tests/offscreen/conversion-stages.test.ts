import { NamedStage, StageChain } from "../../src/offscreen/conversion-stages";

import { UserFacingError } from "../../src/shared/plain-words";

const reporter = () => vi.fn();

describe("NamedStage", () => {
  it("hands on what its step made, reporting under its own name", async () => {
    const listener = vi.fn();
    const stageReporter = vi.fn().mockReturnValue(listener);
    const step = {
      run: vi.fn((input: number, onProgress: (ratio: number) => void) => {
        onProgress(0.5);
        return Promise.resolve(input + 1);
      }),
    };

    await expect(
      new NamedStage("fetch", step, { error: vi.fn() }).run(1, stageReporter),
    ).resolves.toEqual({ ok: true, value: 2 });
    expect(stageReporter).toHaveBeenCalledWith("fetch");
    expect(listener).toHaveBeenCalledWith(0.5);
  });

  it("keeps an unknown error to the console and sends no sentence", async () => {
    const error = new Error("broke at /tmp/x");
    const step = { run: vi.fn().mockRejectedValue(error) };
    const log = { error: vi.fn() };

    await expect(
      new NamedStage("convert", step, log).run(1, reporter()),
    ).resolves.toEqual({ ok: false, stage: "convert", sentence: undefined });
    expect(log.error).toHaveBeenCalledWith(expect.any(String), error);
  });

  it("sends the sentence an error was given for the person", async () => {
    const step = {
      run: vi.fn().mockRejectedValue(new UserFacingError("Try another")),
    };

    await expect(
      new NamedStage("convert", step, { error: vi.fn() }).run(1, reporter()),
    ).resolves.toEqual({
      ok: false,
      stage: "convert",
      sentence: "Try another",
    });
  });
});

describe("StageChain", () => {
  it("runs the next stage on what the first handed on", async () => {
    const first = { run: vi.fn().mockResolvedValue({ ok: true, value: 2 }) };
    const then = { run: vi.fn().mockResolvedValue({ ok: true, value: "3" }) };
    const stageReporter = reporter();

    await expect(
      new StageChain(first, then).run(1, stageReporter),
    ).resolves.toEqual({ ok: true, value: "3" });
    expect(first.run).toHaveBeenCalledWith(1, stageReporter);
    expect(then.run).toHaveBeenCalledWith(2, stageReporter);
  });

  it("stops at the first stage that fails", async () => {
    const failure = { ok: false, stage: "fetch", sentence: "403" } as const;
    const first = { run: vi.fn().mockResolvedValue(failure) };
    const then = { run: vi.fn() };

    await expect(new StageChain(first, then).run(1, reporter())).resolves.toBe(
      failure,
    );
    expect(then.run).not.toHaveBeenCalled();
  });
});
