I'm an impatient guy. So you can imagine how I felt in November of last year when I asked Scout to research something and got nothing back.

I typed _"hello?"_. Then three dots. Then a question mark. For half an hour the only reply I got was _"Another message is being processed. Please wait a moment."_

The funny part is that Scout was working the whole time, I just couldn't see it. **And I'm the one who built it.**

## Some context first
Scout was an AI assistant I built at work. I started it in September of last year as a side project that lived in Slack and answered questions about the business: pull a number, chart a trend, research something and write it up.

It got pigeonholed as a _"data bot"_ pretty quickly, so in March I rewrote it to be more of a business partner that could also prep meetings, write, and manage tasks. Over time it got its own computer, memory, a team of helper agents, and it could even publish pages wired to live data.

I built it when Claude had no Slack app, no artifacts connected to your tools, and no integrations with a data warehouse. All of that is supported now, so Scout's purpose has been met, and I'm honestly fine with that.

What I thought was going to be _just a Slack bot_ turned out to be six architectures and about 1,300 commits in a little over a year. I learned a lot along the way, and I want to share the lessons that I think matter the most if you're building AI agents.

A quick note on terms before we start. A model only reads text and writes text back, and it forgets everything between calls. An **agent** is that model running in a loop: it reads the request, uses a tool, reads the result, and keeps going until the job is done. The code that runs the loop is called the **harness**.

<figure data-viz="loop"><figcaption>A simple question going through Scout. The model never touches the data itself, it asks a tool and reads what comes back.</figcaption></figure>

The model sits at the center of that loop, but it's only one of six things I ended up building. There are the people who talk to it, the context it knows, the computer it works on, the tools it can use, the model itself, and the budget that pays for all of it. Any of them can break the whole thing, and each lesson below is about one of them.

### 1. People expect a reaction
When you ask a coworker something, they react. They nod, they say _"let me check"_, you can see them thinking. An agent that works in silence feels broken even when it's doing fine, which is exactly what happened to me that day.

The fix sounds small. Before doing any work, Scout writes one short heads-up like a coworker would: _"Pulling active customers now. August, the latest complete month."_

<figure data-viz="wait"><figcaption>Same question, same twenty seconds. The only difference is one line at second six.</figcaption></figure>

That's it! One line, and now you know it understood the question and which month it picked.

I have to be honest, it took me a year of experiments to get to that one line. In the first week I had a second, smaller model whose only job was to write status lines. Then I tried emoji reactions, live step lists, and rotating loading messages. Some helped and some were just noise. What held up was the signal a good coworker would give you.

Long tasks were a lot harder. You tell Scout to go do an analysis, and it might take a minute or it might take half an hour. The user only sees Scout's promise that it's going to do the thing. I was scratching my head with this one for a while, because there are a few ways to get an agent's messages back to the user and I didn't love any of them:

* **Streaming:** You get every message as it happens, as long as the connection holds up. Mine didn't. One page build ran for about 15 minutes in silence, outlived its connection, and the session got stuck waiting on a result that never arrived.
* **Webhooks:** Reliable, but they fire when the agent stops. If the task took 30 minutes, the user gets a response after 30 minutes.
* **Polling:** It works, but it adds latency, and to be honest it felt like wasting compute and maintenance on a workaround.
* **The agent answers with a tool call:** No plumbing at all, but now you deal with a behavioral issue. What if the agent decides not to use the tool? I tried it, and in a few instances Scout just forgot to answer.

<figure data-viz="transport"><figcaption>The same 30-minute task, four ways. The agent has something to say six times, and what the person sees depends on how the messages travel.</figcaption></figure>

I ended up running a multi-layer approach: streaming as the fast path, and webhooks as the backstop for when the stream died. I didn't like the complexity of it, but it's what worked. Scout stopped showing loading messages that blocked you from sending follow-ups, it answered in a few seconds, and it did the heavy work in the background.

Something I didn't expect: **a weaker model that acknowledges you and shows its work feels smarter than a stronger one that goes quiet.**

> The first lesson I learned was that people judge how smart your agent is by how the conversation feels.

### 2. Context is everything, and it's not free
Models are good out of the box, but they don't know your company.

Scout got its context from four places: its instructions, the descriptions of its tools (that's the only way a model knows what a tool is for), the notes it kept about each person, and what it knew about the business. The last one made the biggest difference. When Scout met someone new it offered to look up their role and their goals first, so it wasn't answering a stranger anymore.

However, every word of context gets read again, and paid for, on every single turn.

<figure data-viz="context"><figcaption>Four layers that are always there, plus a conversation that keeps growing. All of it is read again on every turn.</figcaption></figure>

Long conversations got slow, then expensive, and sometimes Scout just got stuck. I had to ask everyone to open a new chat for every new topic, and later Scout started suggesting it by itself when a thread got too long. Big AI already has enough coin.

It also helps to load things only when they're needed. When I moved the data analysis instructions out of the main prompt and into a skill that Scout loads on demand, the conversations that had nothing to do with data used about 62% fewer tokens.

Then there was Dreaming. It's a memory consolidation technique: every morning Scout re-read up to fifty past conversations for every active user to tidy up its memory. This helped older models that struggled with long context.

Guess what? **By August it was half of Scout's bill.** Newer models recall things just fine without it, so I turned it off.

> Soon enough, I learned my second lesson: context can make your product, and it can also become your biggest expense without you noticing.

### 3. Give the AI a computer, not just tools
The first Scout was one agent inside a single container that everyone shared. One day it got stuck running two expensive queries, ran out of memory, and stopped answering everybody.

I added guardrails first: the warehouse cancelled any query that ran for more than 30 seconds, and results were capped at 100 rows. I also kept giving the container more memory: 4 GB, then 16, then 24. In February I even scheduled it to restart every night. That lasted exactly one day.

<figure data-viz="shared"><figcaption>Why the shared container had to go. With one machine, a single heavy conversation is everybody's problem.</figcaption></figure>

That same weekend I rebuilt Scout so every conversation got its own small computer, with a filesystem, a terminal, Python, and a browser. Now you could push Scout harder without breaking someone else's work.

It turned out to be more than a safety thing. Imagine someone hands you a hundred pages of financial data and asks _"what do you think about our revenue?"_, but you have no calculator, no spreadsheet, and nowhere to write. You would skim and guess. That's an AI with a pile of data and only a few tools.

With its own computer, Scout can save the data, write a script to clean it, compare months, run statistical tests, and actually check its own work.

<figure data-viz="room"><figcaption>"Which customers churned last month? Chart it." This is roughly what that looks like from the inside.</figcaption></figure>

This changed how I worked too. Part of my day was talking to Scout to see what I could improve for it. Sometimes it complained about not having access to something, or that it had to build workarounds to fix broken stuff. It's like it had a little wishlist, and I kept building until it could work without complications.

> The third lesson: agents guess when the environment makes the job hard, so fix the environment before you blame the model.

### 4. Not every question needs an agent
That freedom is slow, and every step is billed. Also, a lot of questions don't need it. _"What was our MRR last month?"_ has exactly one right answer.

For those, Scout asked a semantic layer where every metric has one agreed definition. One call, and the same number every time. I learned why this matters the hard way: once, a query built on the wrong table quietly dropped paying customers from a revenue total. Nothing failed, the number was just wrong.

In the end this is what people valued the most: numbers they could trust, the same ones they saw in their leadership meetings, because Scout was wired to **not** make up its own definitions.

Tools need the same care. Every integration I connected added more tool descriptions to the context. With all eight connected, Scout had to read over 400,000 tokens before it could even say hello, and it kept picking the wrong tool. One day a teammate asked me in a public channel if Scout was drunk. I had to admit it was, a bit. It was too many tools.

The fix at the time was splitting Scout into a coordinator with four specialists, where each specialist only knew its own group of tools.

<figure data-viz="tools"><figcaption>Tool descriptions are context too. After the split, the coordinator started every conversation with about 13,000 tokens instead of 410,000.</figcaption></figure>

I also capped Scout at 25 steps per question. Most answers take 5 to 15, and the cap prevents the rare case where it gets stuck in a loop and never answers.

The thing is, when an agent stumbles and recovers by itself, the person asking never sees an error. **You only see it if you have observability**, and I think this is a crucial point. I added tracing a couple of months in, and after moving to Claude Managed Agents I could open any session and read it step by step: which tool it picked, what came back, and where it had to retry.

<figure data-viz="trace"><figcaption>An example of a stumble that never raises an error. You only find it if you open the session and read it.</figcaption></figure>

That's how you adjust the AI's experience. You read what it actually did, and you fix whatever made it stumble: a confusing tool description, a missing permission, an instruction that pulls it the wrong way. In June I audited fifty real conversations and rewrote how Scout communicates based on what was in them.

> Yet again, I learned another lesson: an agent can stumble without raising a single error. If you don't have observability, the only place you'll see it is on the bill.

### 5. Token pricing can be misleading
I have to be honest, I assumed the cheapest model per token was the cheapest model to run.

Think about hiring two analysts by the hour to build the same report. The junior costs less per hour and takes a week. The senior costs more and is done in an afternoon.

So before switching models I measured it. I grabbed the most common workflows from real Scout sessions and ran them on three setups:

<figure data-viz="price"><figcaption>Cost, model calls, and time to finish the same three analysis threads.</figcaption></figure>

Opus 5 on low effort, the option that sounds cheapest, was the most expensive one and the one that took the longest. Fable costs twice as much per token and it was the cheapest per task.

Higher intelligence means fewer mistakes and fewer steps to get things done. Fewer steps means less thinking, and less thinking means a lower bill, because you're billed by words processed. Lower effort isn't automatically cheaper either, if the model needs more tries to get there.

Nineteen days later Opus 5.5 came out, better and cheaper per token than both, and Scout switched the same day. I could do that because I already had a small set of real tasks to score models on quality, time, and cost.

> The fifth lesson: price per token is not price per task, and the only way to know is to measure it with your own tasks.

### 6. Budget shapes every PR you ship
And I mean that quite literally. This is what a year of Scout looked like:

<figure data-viz="arch"><figcaption>Six architectures in a year. Most of the moves were about speed or money.</figcaption></figure>

Number five was fast and it was good, but it was also expensive. In the peak month half of the bill was Dreaming, and almost another third was all those helper agents. Subagents need to do their own thinking, and more thinking means more words processed.

So I shipped the breaking changes, over 300 commits in September alone: Dreaming off, one agent instead of a team, shorter instructions (one skill went from 47 KB to 5 KB), and a stronger model. Building a page went from 20 or 30 steps to 5 or 10. The next month cost less than half, and the one after was on pace for less than a third.

Funny enough, on the second day of the project I added more agents, and on the third day I removed them and kept only one. It took me a year to end up in the same place.

It wasn't free. The new Scout felt slower when answering messages. It's a trade-off, but I prefer Scout being accurate and cost-effective rather than fast and expensive.

Then there's **caching**, which might be the biggest one. The model re-reads the whole conversation on every turn, and prompt caching lets it skip what hasn't changed. On Opus 5.5, a cached token costs a twentieth of a fresh one. The catch is that the cache only matches from the very beginning. If you change one character near the start, everything after it is read again at full price.

<figure data-viz="cache"><figcaption>Scout's prompt had a sign-in link with a timestamp that changed every second. The fix was rounding it to the hour.</figcaption></figure>

With the cache serving about 85% of what Scout read, my estimate was that caching alone saved several times the entire bill. And if it breaks, nothing looks wrong. The agent keeps working until the invoice shows up.

> And with this I learned a valuable lesson: every architecture decision is also a budget decision. I prefer to start with a tight budget and loosen it, rather than spend big and then cut.

## Then Claude caught up
Back in February I was already wondering if I could just use Claude and focus on connectors and skills, instead of maintaining my own agent. It wasn't there yet.

In April I started rewriting Scout on Claude Managed Agents, and a lot of the infrastructure I ran by hand was gone. In June, Anthropic shipped its own agent for Slack. I told my team it couldn't replace Scout yet, but it soon would. By September, Claude had the same data integrations Scout used to pull trusted metrics, and I was the one saying there was no reason to keep Scout around.

It's a weird thing to recommend retiring the thing you built. But what I wanted was for people to get answers they can trust, and now they get that without anyone having to jump when Scout breaks.

Building an agent myself was never the point. The point was bridging the gap between questions, answers, and actions. So the work moved from building my own AI agent to building evals, skills, and connectors for Claude. We meet our users where they are.

## Conclusion and recommendations
If you're about to build an agent, here's what I would tell you:

1. **Start simple and rent what you can:** With the plain API you get the model, and you build the loop, the computer, and the memory. With an agent SDK you get the loop and you run the computer. With a managed platform both are run for you. I spent seven months on the second one keeping machines healthy, and that was real work.
2. **Show what the AI is doing:** Acknowledge first, work after.
3. **Know what your context costs:** Check it per turn, and check that your cache is actually being hit.
4. **Give the AI a real environment:** And a single source of truth for the questions that have one right answer.
5. **Read your sessions:** Set up observability from day one. It's how you find what makes the agent stumble.
6. **Keep your own benchmark:** A handful of real tasks is enough to make a model upgrade a same-day decision.
7. **Use AI to build AI:** Two out of every three commits in Scout's repository were written with Claude.

Agentic systems are fun to build, but also very hard to wire up. The lines between all these pieces are thin: a cache breaks and the bill climbs, a status line disappears and the product feels broken, a tool is missing and the AI guesses. And sometimes they just go do their own stuff like little kids.

Still, the thing you're building talks back and lets you know what it needs to succeed. It has been an incredible journey for me, and it feels like it's just starting.

## Further reading
These are the resources from Anthropic that helped me the most:

* [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
* [Writing effective tools for AI agents](https://www.anthropic.com/engineering/writing-tools-for-agents)
* [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
* [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
* [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)

Feel free to reach out if you have any questions.
