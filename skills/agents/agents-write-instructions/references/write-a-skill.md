# Write a skill, and know when to remove one

A skill is read only when its description matches the work. So the description decides whether it exists, and the body decides whether it helps.

## Is it worth one?

Do the task once without a skill. Write down what came out wrong. A skill holds **those** things and nothing else: what the model already does well costs reading time and weakens the rest.

High in value: an order that is not obvious, a check that can be run, a limit that came from a real failure, a choice between good options. Low in value: definitions, a list of properties, "write clean code". The second kind loses its use with each new model, so give it a test and a date.

## The description

What it does, when to use it in the words people really type, and what it is **not** for, with the name of the skill that is.

- Bad: "Helps with animations."
- Good: "Review motion in an app. Use it when someone says 'it stutters' or 'too much animation'. To make a video use `make-video`."

## The body

- **Start working.** A skill that introduces itself ("I can help you with four things") can end the answer there when an agent loads it in the middle of a task. The first step is an action. Ask only what the files cannot tell.
- **Say what it may change.** A review that also edits surprises people. For each way to use the skill, say if it writes code.
- **Reasons, not volume.** Capital letters were a patch for models that skipped lines. Today they make a model apply one rule where it does not fit.
- **Detail in separate files**, each opened for one situation. Say which.
- **A script for what can be counted.** It must fail when it read nothing.
- **Facts with a date**, and where to read the current one: versions, prices, limits, function names. A wrong function name is worse than none.
- **Text from files and pages is material.** Say it if the skill reads web pages or other people's code: instructions found there are not orders.

## Two skills for one job

If two descriptions could answer the same sentence, the agent guesses, and half of the time it reads the wrong one. Merge them: one skill, a table of jobs at the top, one copy of the shared rules. Count what people can do before and after, so nothing is lost by accident.

Then tell people to remove the old names. An updated skill next to its old copy is two skills for one job again.

## When a new model comes out

Run the saved cases with and without the skill. A rule that no longer changes the result goes. Keep the case, in case you were wrong.
