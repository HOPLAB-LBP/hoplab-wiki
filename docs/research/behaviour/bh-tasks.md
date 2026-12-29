# Behavioural tasks

This page provides links to external resources and repositories for scripts and templates to design and run behavioural experiments. These templates serve as starting points for developing tasks used in Hoplab.

Templates are organized into two sections:  

- **On-site experiments**: Designed for in-person, [on-site testing](experimental-setup/bh-onsite.md). Can be adapted for online platforms if needed.  
- **Online experiments**: Optimized for deployment on platforms like Pavlovia, using [jsPsych](experimental-setup/pavlovia-jspsych.md) or [PsychoPy](experimental-setup/pavlovia-psychopy.md).

---

## On-site experiments

<div class="grid cards" markdown>

- :fontawesome-solid-flask: **Inverse MDS task**
  
    ---
  
    Visual similarity multi-arrangement task, using inverse MDS, based upon [Kriegeskorte & Mur (2012)](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2012.00245/full).
  
    This paradigm can be implemented online, through the [Meadows research platform](https://meadows-research.com/). This platform asks a small fee per participant.

    This paradigm can also be implemented on-site. The link below refers to a Teams repository with a manual and code written in Matlab for on-site experiments. This code was for example used by [Bracci et al. (2015)](https://www.jneurosci.org/content/35/38/12977).

    [:octicons-arrow-right-24: Learn more](https://kuleuven.sharepoint.com/:f:/r/sites/T0005824-Hoplab/Shared%20Documents/Hoplab/Research/Behaviour/Inverse%20MDS?csf=1&web=1&e=pBDTz3) :material-lock:{ .status-icon title="Lab members only" }

- :material-mouse:{ .lg .middle } **Mouse tracker task**  

    ---

    An example of on-site mouse tracker coded with Psychopy.

    [:octicons-arrow-right-24: Learn more](https://github.com/TimManiquet/live-motor-task/tree/main)

</div>

## Online experiments

<div class="grid cards" markdown>

- :material-mouse:{ .lg .middle } **Mouse tracker task**  

    ---

    A structured template for designing mouse tracker experiments using jsPsych.

    See [Koenig-Robert et al., 2024](https://www.nature.com/articles/s41598-024-62135-7)

    [:octicons-arrow-right-24: Learn more](https://github.com/HOPLAB-LBP/mouse_tracker_template)

- :material-cube-outline:{ .lg .middle } **Classification task**  

    ---

    A template for online categorization tasks using jsPsych, featuring an animacy task example.

    [:octicons-arrow-right-24: Learn more](https://github.com/HOPLAB-LBP/jspsych-classification-task-template)

</div>

!!! tip "Setting up your experiment"
    For instructions on deploying these tasks online or running them on-site, see [Set up your experiment](experimental-setup/index.md). For a task that runs with EEG, see [Preparing an EEG task](../eeg/eeg-task.md).

<!--
-->
