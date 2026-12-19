Large Language Model (LLM)

two files (llama-2-70b)

    - parameters(140GB)
    - run.c(~500 lines of C code)

Training them is more involved.
Think of it like compressing the internet

chunks of the internet (~10TB of text)->6,000 GPUs for 12days,~2M ~1e24 FLOPS->parameter.zip (~140GB file)


Neural Network
Predicts the next word in the sequence

cat,sat,on,a (e.g context of 4 words) ->>>>>mat(97%)(predict next word)

Next word prediction forces the neural network to learn a lot about the world

The network "dreams" internet documents:
Java code dream
Amazon product dream
Wikipedia article dream


how does it work?
    Little is known in full detail...
        - Billions of parameters are dispersed through the network
        - We know how to iteratively adjust them to make it better at prediction
        - we can measure that this works, but we don't really know how the billions of parameters collaborate to do it.

==> think of LLMs as mostly inscrutable artifacts, develop correspondingly sophisticated evaluations.

Training the Assistant
(Just swap the dataset, then continue training)

written by people (~100k conversations)

After finetuning you have an Assistant:


Summary : how to train your ChatGPT
Stage 1: Pretraining (every ~year)
    - 1. Download ~10TB of text
    - 2. Get a cluster of ~6,000 GPUs.
    - 3. Compress the text into a neural network, pay ~2M , wait ~12days
    - 4. Obtain base model

Stage 2: Finetuning(every ~week)
    - 1. Write labeling instructions
    - 2. Hire people, collect 100K high quality ideal Q&A responses, and/or comparisons.
    - 3. Finetune base model on this data, wait ~1 day.
    - 4. Obtain assistant model
    - 5. Run a lot of evaluations
    - 6. Deploy
    - 7. Monitor, collect misbehaviors, go to step 1.


The second kind of label: comparisons
It is often musch easier to compare Answers instead of writing Answers.

Labeling instructions

Increasingly, labeling is a human-machine collaboration...


Now about the future:

LLM Scaling Laws:
    Performance of LLMs is a smooth, well-behaved, predictable function of ;
        - N, the number of parameters in the network
        - D, the amount of text we train on
        And the trends do not show signs of "topping out"
        => we can expect more intelligence "for free" by scaling

We can expect a lot more "general capability" across all areas of knowledge:

DEMO
LLM uses Bing Search