---
title: "How Well Do We Explain What We Fix?"
summary: "Two engineers can implement the same fix and leave a customer with very different impressions. I revisit a message I sent to operations and what I’d change today."
date: '2026-12-16'
slug: how-well-do-we-explain-what-we-fix
relatedWork:
  title: "Leading technical reporting across three nationwide launches"
  href: "/en/experience/#launch-title"
  summary: "The three launches together accounted for over 200,000 new contracts in their first two months. By the third, I was leading daily briefings for managers and Operations."
---

“We’ve found the cause” would be good news to me. If I’d spent the morning trying to understand why an application was stuck, I’d probably be quite pleased to write those words. Now imagine getting that update just before you ring a customer back. Can you finish their application? Should you ask them to try again? You could read my message twice and still have no idea what to tell them.

Take something as simple as an error message. I’ve seen processes fail at the same step for different reasons, with the user getting the same plain-language error message each time. I understand why, as showing someone fifteen lines of a Java stack trace is unlikely to help them understand what went wrong.

Now suppose I fix one of those issues and tell the user they can get back to work. A week later, the process fails at the same step and, although the cause is different this time, the message on their screen is exactly the same as before. I’d understand if they wondered whether I’d really fixed it the first time. They might even start to question my judgement or think I’d told them it was fixed just to get them off my back.

What I find particularly interesting about this situation is that two engineers could solve exactly the same problem, implement exactly the same fix and leave the customer with two very different impressions of their work.

## Looking back at my own messages

I wish I could say that I always get this right, although looking back at a message I sent to operations a while ago, I’m afraid I have a fairly good example of the opposite.

We were investigating why a number of suspended contracts couldn’t be reactivated. After several days of testing, we found a way to reactivate them and resume collecting outstanding payments.

I could have told operations we’d found a solution. However, when we tested what would happen if a subsequent change to the contract triggered a recalculation, we found that the resulting payments were considerably higher than they should have been.

Imagine having to explain to a customer several months later that they’d been overcharged because of a solution you’d assured them would work.

Here’s how I opened my message to operations:

> Sorry for the delay in getting back to you. We wanted to explore all the options before drawing any conclusions. We’ve spent the week running tests and the contracts still aren’t in the state they should be in after reactivation. I’ll go through what we’ve found and then you can let us know how you’d like to proceed.

Further down the message, I explained the risks associated with each option and shared the recommendation I’d agreed on with my tech lead and my manager.

Reading that message again, I realise that I’d already answered most of the questions operations might have had. The problem was how far they had to read before finding those answers.

What mattered most to operations was that we could start dealing with the affected contracts straight away, even though we’d ruled out the first approach. If I were writing to them today, I’d probably start there.

> We can start applying a workaround to individual contracts straight away. We can keep doing this until we deploy the permanent fix to production.
>
> I’d recommend this workaround over the first option we tested, which could lead to customers being overcharged if the price were recalculated later.
>
> If you’re happy to go ahead, we’ll let you know as soon as we’ve adjusted each contract. You can then reactivate it and submit the outstanding payment for collection.

I’d still want to explain why it had taken us a week to get back to them. I’d just put that part a little further down.

## Understanding both sides of the conversation

Working directly with the business team throughout this investigation also reminded me of something I’ve come to appreciate about dealing with people we often describe as non-technical users. Although I may know more about what happens behind the scenes, the person I’m speaking to may know considerably more about the business process than I do.

That’s one of the things I appreciate about working directly with users. As much as I’m there to explain how the software behaves, there are occasions when I’m the one who needs an explanation.

That’s also why I find [Iowa State’s technical communication guide](https://home.engineering.iastate.edu/~jea/w3-class/204/notes/Communications_Guide/commguide.pdf#page=6) particularly relevant to my work. It discusses the importance of adapting the way we communicate engineering concepts to different audiences and for different purposes. In my experience, however, working out exactly what someone needs to know can be considerably more difficult than it sounds.

From my point of view, one of the most interesting aspects of working as a solutions engineer is being involved in conversations with both the people who develop the software and those who use it. I need to understand why the system calculates an incorrect amount just as much as I need to know under what circumstances a customer might actually be charged that amount. Being able to take what I’ve learnt from each side and explain it to the other is where I think much of the value of the role lies.

The same applies when we explain our work to our managers. After all, considering how much of an engineer’s work takes place without anyone else being present, I find it difficult to see how we can expect others to fully appreciate our contribution if we struggle to explain it ourselves.

Whenever I recommend a solution to a customer, I’m asking them to trust my understanding of their problem and, in many cases, to make a decision based on my judgement.

I’m still learning how to do that, as some of my own messages would suggest.

Whenever I find myself writing a lengthy explanation of a technical problem, I try to imagine being the person waiting for that email. Chances are, before getting into any of the technical details, I’d want to know the answer to three fairly simple questions. Do you have a solution to my problem? When will it be available? And what do we need to do next?

Of course, I won’t always be able to give the customer a date for a permanent fix. In that case, I can still tell them what we’re investigating and when they can expect to hear from me again.

For me, part of the job of a solutions engineer is finding out what the customer needs to get done in the meantime. If there’s a workaround that would let them carry on safely, I’d explain its limitations and ask whether it would work for them until the permanent fix is in place.

What I’ve come to realise, particularly since working more closely with customers, is how much influence we have over their perception of the work we do. We can spend days investigating an incident, find a perfectly valid solution and still leave someone wondering whether we’ve actually solved their problem.

And if, after all that work, the person who asked for our help walks away with that impression, I think it’s worth asking ourselves how well we’ve done our job.