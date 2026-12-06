Today Claude can run the whole data pipeline at my work. It moves the data in, models it, and pushes it back out to the tools people use. I tell it what to do and when, and I steer it.

I have to be honest, that used to be most of my job as a data engineer. And it's not just me. The analyst who only did analytics and the ML person who only trained models were also hired for something they knew how to _do_.

So I've been asking myself what's left, and I think the answer is two things: **knowledge transfer and evals.**

## Roles are flattening
Data teams were split by craft. One person wrote the SQL and built the dashboards, another one trained the models, and another one built the pipelines. Each of those took years to get good at.

Now you tell an AI to do the thing and it does it. It's kind of crazy how you can just make stuff happen now. An analyst can ship a pipeline, and a data engineer can ship a churn model. What you can do doesn't set you apart the way it used to, so those jobs are blending into one broader role.

<figure data-viz="flat"><figcaption>Three jobs that were split by what each one could do. The AI can do all three now, so what's left looks the same for everyone.</figcaption></figure>

However, that doesn't mean people are going to stop working. Everyone can produce a churn analysis now, but not everyone can tell you it's wrong. **The AI took over the doing. The knowing is still on us.**

## Same question, three answers
Every business creates a ton of data that's very niche, and it means something different from one company to the next. MRR is a good example, because it's not the same metric everywhere. Do trials count? What about paused accounts, or the customer who pays once a year? The answers come from the company's history: old decisions, long discussions, and things people agreed on in a meeting years ago.

An AI knows none of that unless someone tells it.

So imagine finance asks an AI for last month's MRR, then leadership asks, and then sales. They can get three different numbers. Why? Because one AI included a type of account that should have been excluded, and another one did some other little thing differently.

<figure data-viz="mrr"><figcaption>Made-up numbers. The same question asked three times, and what changes when the definition is written down once.</figcaption></figure>

Nothing failed here. Every answer looks right and comes with a nice explanation, and three people take three different numbers to the same meeting.

Numbers don't lie. Interpretation, manipulation, and different definitions do.

## Write down what you know
The first half of the fix is knowledge transfer. Whatever I know about MRR has to live where the AI can read it.

If you have a semantic layer, give the AI a tool to query it and the metric is fixed in one place. You don't need one, though. You can write a [skill](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview), which is a folder with instructions that Claude loads only when the question comes up, and explain there how to calculate MRR with SQL on your data warehouse, or even from Excel files.

What matters the most is what you put in there. Not just the formula, but your experience, the company's history, the agenda that's out there for everyone, and the hidden agenda as well.

<figure data-viz="skill"><figcaption>What I would put in a skill for MRR. The formula is the smallest part of it.</figcaption></figure>

Anyone can write the formula. The rest is what you know because you were there, and that's the part that makes it _your_ company's MRR.

Anthropic [compares writing a skill](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills) to putting together an onboarding guide for a new hire, and I think that's the right way to see it. What would you tell a new analyst in their first week so they don't show up to finance with the wrong number?

## Then prove it works
A skill is still just instructions, and nothing guarantees the AI follows them the way you meant. This is where evals come in, and I think they're central to everything.

An eval is a test for the AI: a real question, the answer I already signed off on, and a check that the AI got there the way it's supposed to. That's it! As a data engineer, my job is to make sure everyone gets the same answer no matter who asks, and evals are how I know.

<figure data-viz="evals"><figcaption>A few questions with answers I trust, run again every time the skill changes.</figcaption></figure>

Guess what? The evals teach me too. When one fails, it's usually because of something I knew and never wrote down, like _"obviously you don't count paused accounts"_. So the miss goes back into the skill, and the questions people really ask become new evals. The two keep feeding each other.

Anthropic's guide for writing skills goes even further. It says to [build the evaluations first](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices), before you write a lot of documentation. And if you went with a tool instead of a skill, their [post on writing tools](https://www.anthropic.com/engineering/writing-tools-for-agents) says the same thing: test it with real tasks, where each question is paired with an answer you can verify.

This is also why it has to be someone who knows the business. In [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), a good task is one where two domain experts would reach the same verdict on their own. If two people in your company can't agree on what MRR was last month, the AI was never the problem.

You can fake this part too. An eval that only checks if the answer looks nice will pass every single time. Writing a good one takes knowing where the data goes wrong, and that's exactly the expertise that isn't being flattened.

## Conclusion and recommendations
The roles are flattening, but the work is still there. It moved from doing to knowing. If you work with data, this is what I would do:

1. **Write down what you know:** The definition, what stays out, the history, and why the number matters.
2. **Collect real questions:** Anthropic's advice is that 20 to 50 simple tasks taken from real failures are enough to start. So grab the questions people actually asked and write the answers yourself.
3. **Run them on every change:** So every edit to a skill has a result attached.
4. **Turn every miss into a rule, and into a test:** If the AI got it wrong, you probably never told it.

Humans still have to steer the AI toward what the company is trying to achieve. We just do it by teaching and checking now, and a lot less by typing the SQL ourselves.

## Further reading
I strongly recommend these, all from Anthropic:

* [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
* [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
* [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
* [Writing effective tools for AI agents](https://www.anthropic.com/engineering/writing-tools-for-agents)
* [Building custom Skills for Claude](https://platform.claude.com/cookbook/skills-notebooks-03-skills-custom-development) (cookbook)
* [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)

Feel free to reach out if you have any questions.
