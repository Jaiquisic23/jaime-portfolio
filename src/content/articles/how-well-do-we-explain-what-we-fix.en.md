---
title: "How Well Do We Explain What We Fix?"
summary: "Two engineers can implement the same fix and leave a customer with very different impressions. I revisit a message I sent to operations and what I’d change today."
date: '2026-12-15'
slug: how-well-do-we-explain-what-we-fix
---

“We’ve found the cause” would be good news to me. If I’d spent the morning trying to understand why an application was stuck, I’d probably be quite pleased to write those words. Now imagine getting that update just before you ring a customer back. Can you finish their application? Should you ask them to try again? You could read my message twice and still have no idea what to tell them.

That gap is why I care about communication in technical support. Ohio State’s [engineering communication handbook](https://ohiostate.pressbooks.pub/feptechcomm/chapter/1-writing-process/) puts it bluntly. “An engineer’s work, no matter how impressive, is useless unless it is communicated to others.” Personally, I’d take that a step further and say that the customer needs to understand what we’ve fixed and what that means for them. Sometimes the only part of my investigation the customer sees is the message I send back. How I explain a solution makes a real difference to whether they feel we’ve understood the problem and whether they’re comfortable using what we’ve given them.

Take something as simple as an error message. I’ve seen processes fail at the same step for different reasons, with the user getting the same plain-language error message each time. I understand why, as showing someone fifteen lines of a Java stack trace is unlikely to help them understand what went wrong.

Now suppose I fix one of those issues and tell the user they can get back to work. A week later, the process fails at the same step and, although the cause is different this time, the message on their screen is exactly the same as before. I’d understand if they wondered whether I’d really fixed it the first time. They might even start to question my judgement or think I’d told them it was fixed just to get them off my back.

What I find particularly interesting about this situation is that two engineers could solve exactly the same problem, implement exactly the same fix and leave the customer with two very different impressions of their work.

## Looking back at my own messages

I wish I could say that I always get this right. Looking back at some of the messages I’ve written to users, I can see how much time I’ve spent explaining an investigation before getting to the part they were actually waiting for.

A while ago, we were investigating why a number of suspended contracts couldn’t be reactivated. After several days of testing, we found a way to reactivate them and resume collecting outstanding payments.

I could have told operations we’d found a solution. However, when we tested what would happen if a subsequent change to the contract triggered a recalculation, we found that the resulting payments were considerably higher than they should have been.

Imagine having to explain to a customer several months later that they’d been overcharged because of a solution you’d assured them would work.

Here’s how I opened my message to operations:

> Sorry for the delay in getting back to you. We wanted to explore all the options before drawing any conclusions. We’ve spent the week running tests and the contracts still aren’t in the state they should be in after reactivation. I’ll go through what we’ve found and then you can let us know how you’d like to proceed.

I went on to explain what we’d tested and where we’d run into problems. I also outlined the risks of each option and shared the recommendation I’d agreed on with my tech lead and my manager.

Reading that message again, I realise that the most important piece of information was somewhere in the middle of my explanation. We could reactivate the contracts, but doing so could create a financial problem for the customer further down the line. That was probably where I should have started.

If I were writing to them today, I’d probably open with something like this.

> We can reactivate the contracts and collect the outstanding payments. However, our tests showed that if the price were recalculated at a later stage, customers could end up paying considerably more than they should.

I’d still want to explain why it had taken us a week to get back to them. I’d just put that part a little further down.

In [It Works Today. What Happens Six Months from Now?](https://jaimequinterosicre.com/en/articles/it-works-today-six-months-from-now), I wrote about the longer-term consequences of changing a system. Looking back at this incident, I think there’s a question I left open. Once we’ve identified those risks, how do we make sure the people deciding whether to go ahead understand what they’re agreeing to?

In our case, we ruled out the first workaround because of the risk of overcharging customers. The alternative worked in every scenario we tested, including the one that had exposed the problem. Before implementing it in production, we also gave the business team the opportunity to review the results in a test environment.

## Understanding both sides of the conversation

Having said that, working with people who use the software every day has its own challenges. Although I may know more about what happens behind the scenes, the person I’m speaking to may know considerably more about the business process than I do.

That’s one of the things I appreciate about working directly with users. As much as I’m there to explain how the software behaves, there are occasions when I’m the one who needs an explanation.

That’s also why I find [Iowa State’s technical communication guide](https://home.engineering.iastate.edu/~jea/w3-class/204/notes/Communications_Guide/commguide.pdf#page=6) particularly relevant to my work. It discusses the importance of adapting the way we communicate engineering concepts to different audiences and for different purposes, although, in my experience, working out exactly what someone needs to know can be considerably more difficult than it sounds.

From my point of view, one of the most interesting aspects of working as a solutions engineer is being involved in conversations with both the people who develop the software and those who use it. I need to understand why the system calculates an incorrect amount just as much as I need to know under what circumstances a customer might actually be charged that amount. Being able to take what I’ve learnt from each side and explain it to the other is where I think much of the value of the role lies.

The same applies when we explain our work to our managers. After all, considering how much of an engineer’s work takes place without anyone else being present, I find it difficult to see how we can expect others to fully appreciate our contribution if we struggle to explain it ourselves.

I think being able to sell yourself and the work you do is a skill we sometimes underestimate in engineering. Whenever I propose a solution to a customer, I’m asking them to trust my understanding of their problem and, in many cases, to make a decision based on my recommendation. How confidently they can make that decision depends, at least in part, on how well I’ve explained it.

I’m still learning how to do that, as some of my own messages would suggest.

What I’ve come to realise, particularly since working more closely with customers, is how much influence we have over their perception of the work we do. We can spend days investigating an incident, find a perfectly valid solution and still leave someone wondering whether we’ve actually solved their problem.

And if, after all that work, the person who asked for our help walks away with that impression, I think it’s worth asking ourselves how well we’ve done our job.