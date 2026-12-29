# Neural networks

Deep neural networks (DNNs) trained on images predict neural responses along the primate ventral visual stream better than earlier models ([Yamins et al., 2014](https://doi.org/10.1073/pnas.1403112111)), and the [Brain-Score](https://www.brain-score.org) benchmarks compare many of them. We show a network the same images as our participants, record what its layers do, and compare those activations with human data recorded for the same images. These can be fMRI, EEG or MEG, intracranial recordings, or behaviour such as similarity judgements and categorisation. This section gets you started with that workflow in Python and [PyTorch](https://pytorch.org/), using a small set of pixel-art images that runs on any laptop.

![Top: the toy kit, 24 pixel-art sprites in three categories, and the design of each sprite, shown on three scenes (meadow, room, night) in two positions (centred, shifted), 144 images in all. Bottom: the workflow, in which the same images go to a network and to a participant, and layer activations are compared with brain patterns by RSA, decoding and encoding](../../assets/dnn/dnn-overview.png)

!!! info "Before you start"
    You need basic Python and [a conda installation](../coding/environment-setup.md#setting-up-a-conda-environment). If either is new to you, start with [Coding practices](../coding/index.md). If neural networks are new to you, look at [From an image to an RDM](dnn-setup.md#from-an-image-to-an-rdm) first.

All pages use the same small dataset, so you can run every code block as you read. It has 24 pixel-art sprites in three categories, each shown on three scenes in two positions, and simulated brain data from ten participants for two regions of interest.

[:material-download: Download the toy kit](../../assets/dnn/dnn-toy-kit.zip){ .md-button } [What is inside](dnn-setup.md#2-get-the-toy-kit){ .md-button }

---

## What do you want to do?

Pick the path that matches your project. Every path starts with [Set up and pick a model](dnn-setup.md).

<div class="grid cards" markdown>

- :material-download-box:{ .lg .middle } __Use a pretrained model__

    ---

    Most projects take this path. Download a public network (AlexNet, ResNet, CORnet, ...), show it your stimuli and record its layers, without training anything.

    [Set up](dnn-setup.md) → [Extract](dnn-extract.md) → [Compare](dnn-compare.md)

- :material-school:{ .lg .middle } __Train or fine-tune a model__

    ---

    When public models do not know your images or task (chess boards, pixel art, new categories), adapt one first.

    [Set up](dnn-setup.md) → [Fine-tune](dnn-train.md) → [Extract](dnn-extract.md) → [Compare](dnn-compare.md)

- :material-shape-outline:{ .lg .middle } __Test a hypothesis about the layers__

    ---

    If you have no human data yet, ask which layers follow the scene, the position or the category of the images, with model RDMs and decoding.

    [Set up](dnn-setup.md) → [Extract](dnn-extract.md) → [Test hypotheses](dnn-model.md)

- :material-brain:{ .lg .middle } __Compare a model with human data__

    ---

    You already have layer activations and human data for the same images (brain patterns or behaviour), and want RSA, decoding or an encoding model. The page also shows how to read betas from an SPM GLM.

    [Set up](dnn-setup.md) → [Compare](dnn-compare.md)

</div>

??? question "Do I need a GPU?"
    No. Everything in this section runs on a laptop CPU. For real projects with large models or many images, use a GPU machine or the VSC cluster (see [how to connect](../fmri/analysis/fmri-hpc.md#2-connecting-to-the-cluster) and the VSC guide [Submit to a GPU node](https://docs.vscentrum.be/leuven/wice_quick_start.html#submit-to-a-gpu-node)). If the environment gives you trouble on a GPU machine, [Set up](dnn-setup.md#1-create-the-environment) shows how to keep training in a separate one.

??? question "I work in MATLAB. Can I still use this?"
    The network side needs Python, because the models, their weights and the tools to read their layers are all Python packages. Once you have saved the activations (as on [Extract activations](dnn-extract.md)), you can also save them as a `.mat` file with `scipy.io.savemat` and run RSA or decoding in MATLAB with the tools you know, for example [CoSMoMVPA](../fmri/analysis/fmri-mvpa.md).
