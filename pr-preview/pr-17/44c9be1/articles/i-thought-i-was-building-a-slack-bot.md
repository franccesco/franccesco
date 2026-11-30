I'm an impatient guy. So you can imagine how I felt last November when I asked Scout to research something and got nothing back.

I typed _"hello?"_. Then three dots. Then a question mark. For half an hour the only reply I got was _"Another message is being processed. Please wait a moment."_

The funny part is that Scout was working the whole time, I just couldn't see it. **And I'm the one who built it.**

## Some context first
Scout was an AI assistant I built at work. It lived in Slack and answered questions about the business: pull a number, chart a trend, research something and write it up.

I built it when Claude had no Slack app, no artifacts connected to your tools, and no integrations with a data warehouse. All of that is supported now, so Scout's purpose has been achieved, and I'm honestly fine with that.

What I thought was going to be _just a Slack bot_ turned out to be six architectures and about 1,300 commits over a year. I learned a lot along the way, and I want to share the lessons that I think matter the most if you're building AI agents.

A quick note on terms before we start. A model only reads text and writes text back, and it forgets everything between calls. An **agent** is that model running in a loop: it reads the request, uses a tool, reads the result, and keeps going until the job is done. The code that runs the loop is called the **harness**.

### 1. People expect a reaction
When you ask a coworker something, they react. They nod, they say _"let me check"_, you can see them thinking. An agent that works in silence feels broken even when it's doing fine, which is exactly what happened to me that day.

Here's what fixed it. A question like _"how many active customers did we have last month?"_ took Scout about twenty seconds to answer. Six seconds in, it would post one line: _"Pulling active customers now. August, the latest complete month."_

That's it! One line, and now you know it understood the question and which month it picked.

It took me way too long to get there. I tried a second, smaller model that only wrote status updates, emoji reactions, live step lists, and rotating loading messages. Some of it helped and some of it was just noise. What stayed was one rule in Scout's instructions: before doing any work, write a short heads-up like a coworker would.

Something I didn't expect: **a weaker model that acknowledges you and shows its work feels smarter than a stronger one that goes quiet.**

> The first lesson I learned was that people judge how smart your agent is by how the conversation feels.

### 2. Context is everything, and it's not free
Models are good out of the box, but they don't know your company.

Scout got its context from four places: its instructions, the descriptions of its tools (that's the only way a model knows what a tool is for), the notes it kept about each person, and what it knew about the business. The last one made the biggest difference. When Scout met someone new it looked up their role and their goals first, so it wasn't answering a stranger anymore.

However, every word of context gets read again, and paid for, on every single turn.

Scout had a feature called Dreaming. It's a memory consolidation technique: every morning it re-read up to fifty past conversations for every active user to tidy up its memory. This helped older models that struggled with long context.

Guess what? **It ended up being half of Scout's bill.** Newer models recall things just fine without it, so I turned it off.

> Soon enough, I learned my second lesson: context can make your product, and it can also become your biggest expense without you noticing.

### 3. Give the AI a computer, not just tools
This one took me a while to understand. I was so focused on the people using Scout that I didn't think about Scout's own experience.

Imagine someone hands you a hundred pages of financial data and asks _"what do you think about our revenue?"_, but you have no calculator, no spreadsheet, and nowhere to write. You would skim and guess. That's an AI with a pile of data and only a few tools.

So Scout got its own small computer for each conversation: a filesystem, a terminal, Python, and a browser. With that it can save the data, write a script to clean it, compare months, run statistical tests, and actually check its own work.

Ask it which customers churned last month and to chart it, and it would work for about two minutes, make eleven tool calls, and drop the chart in the thread.

> The third lesson: agents guess when the environment makes the job hard, so fix the environment before you blame the model.

### 4. Not every question needs an agent
That freedom is slow, and every step is billed. Also, a lot of questions don't need it. _"What was our MRR last month?"_ has exactly one right answer.

For those, Scout asked a semantic layer where every metric has one agreed definition. One call, and the same number every time. I learned why this matters when a query built on the wrong table quietly dropped paying customers from a revenue total.

Tools need the same care. At one point Scout had so many of them that it kept picking the wrong one, and a teammate asked me if Scout was drunk. It wasn't, it just had too many tools.

The thing is, when an agent stumbles and recovers by itself you won't see an error anywhere. You'll only see it on the bill.

> Yet again, I learned another lesson: errors show up in your logs, but wrong tool calls and retries only show up on your bill, so track both.

### 5. Token pricing can be misleading
I have to be honest, I assumed the cheapest model per token was the cheapest model to run. So before switching models I measured it, with the same three analysis threads and the same answers:

| Model | Effort | Cost | Model calls | Time |
| --- | --- | --- | --- | --- |
| Opus 5 | Extra high | ~$9 | 76 | 24 min |
| Opus 5 | Low | ~$12 | 100 | 30 min |
| Fable 5.1 | Low | ~$8 | 54 | 18 min |

Fable costs twice as much per token as Opus 5, and **it was still the cheapest per task.** The option that sounds cheapest, Opus 5 at low effort, was the most expensive one. A stronger model makes fewer mistakes, takes fewer steps, and reads less.

Nineteen days later a newer model came out that was better and cheaper per token than both, and Scout switched the same day. I could do that because I already had a small set of real tasks to score models on quality, time, and cost.

> The fifth lesson: price per token is not price per task, and the only way to know is to measure it with your own tasks.

### 6. Budget shapes every PR you ship
And I mean that quite literally. This is what a year of Scout looked like:

1. **One agent** inside a single shared container.
2. **A computer for each conversation**, which I ran and maintained by hand.
3. **A managed platform** that runs the loop and the sandbox for me.
4. **A coordinator with specialist agents.** With all eight integrations connected, Scout had to read over 400,000 tokens of tool descriptions before it could even say hello. Splitting them across specialists cut that by 97%.
5. **A fast front desk agent** that answered in about two seconds and handed the heavy work to the specialists.
6. **One agent again**, with skills it only loads when a task needs them.

Number five was fast and it was good, but it was also expensive. In the peak month half of the bill was Dreaming, and almost another third was all those helper agents.

So I shipped the breaking changes: Dreaming off, one agent instead of a team, shorter instructions, and a stronger model. The next month cost less than half, the one after was on pace for less than a third, and Scout didn't get worse.

Then there's **caching**, which might be the biggest one. The model re-reads the whole conversation on every turn, and prompt caching lets it skip what hasn't changed at a fraction of the price. The catch is that the cache only matches from the very beginning. If you change one character near the start, everything after it is read again at full price.

Scout's prompt had a sign-in link with a timestamp that changed every second, which would have broken the cache on every turn. The fix was rounding it to the hour.

With the cache serving about 85% of what Scout read, my estimate was that caching alone saved several times the entire bill. And if it breaks, nothing looks wrong. The agent keeps working until the invoice shows up.

> And with this I learned a valuable lesson: every architecture decision is also a budget decision. I prefer to start with a tight budget and loosen it, rather than spend big and then cut.

## Conclusion and recommendations
If you're about to build an agent, here's what I would tell you:

1. **Start simple and rent what you can:** For seven months I kept Scout's machines healthy myself, and that was real work. A managed platform took the loop, the sandbox, and the caching off my plate.
2. **Show what the AI is doing:** Acknowledge first, work after.
3. **Know what your context costs:** Check it per turn, and check that your cache is actually being hit.
4. **Give the AI a real environment:** And a single source of truth for the questions that have one right answer.
5. **Keep your own benchmark:** A handful of real tasks is enough to make a model upgrade a same-day decision.
6. **Use AI to build AI:** Two out of every three commits in Scout's repository were written with Claude.

Scout's purpose has been achieved and the platform does that job now. It was still worth it, because I wouldn't know any of this otherwise. It has been an incredible journey for me, and it feels like it's just starting.

## Further reading
These are the resources from Anthropic that helped me the most:

* [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
* [Writing effective tools for AI agents](https://www.anthropic.com/engineering/writing-tools-for-agents)
* [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
* [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
* [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)

Feel free to reach out if you have any questions.
