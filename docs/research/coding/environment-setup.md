# Environment & editor setup

This page covers how to set up a Python environment for your research projects and how to use Spyder's tools for editing, debugging, and understanding your code.

!!! abstract "On this page"
    - **You need**: a computer on which you can install software. No Python experience is assumed.
    - **You get**: Miniforge, one conda environment per project, Spyder set up with a project, and the Spyder tools for debugging and reading code.
    - **Skip this page** if `conda` and your editor already work: go to [Version control](version-control.md).

For the other tools we use, see [Recommended research software](../../get-started/computer-setup.md#recommended-research-software).

---

## Setting up a Conda environment

Using isolated `conda` environments ensures that each project has the specific dependencies it needs without conflicts. Follow the steps below to create and manage your environments.

### 1. Install Miniforge

The lab uses [Miniforge](https://github.com/conda-forge/miniforge). It is a minimal installer: it gives you the `conda` command and takes its packages from the community channel conda-forge.

=== "Windows"

    <div class="steps-list" markdown>

    1. **Download** and run [the Windows installer](https://github.com/conda-forge/miniforge/releases/latest/download/Miniforge3-Windows-x86_64.exe), and follow the prompts.
    2. **Choose an installation folder** without spaces or special characters in its path.
    3. **Leave "Add Miniforge3 to my PATH environment variable" unticked.** Adding it can break other software that uses Python. To use `conda`, open the **Miniforge Prompt** from the Start menu.

    </div>

=== "Mac"

    <div class="steps-list" markdown>

    1. **Download** the PKG installer for [Apple Silicon](https://github.com/conda-forge/miniforge/releases/latest/download/Miniforge3-MacOSX-arm64.pkg) or [Intel](https://github.com/conda-forge/miniforge/releases/latest/download/Miniforge3-MacOSX-x86_64.pkg).
    2. **Run the Installer**: Open the downloaded `.pkg` file and follow the steps on screen. Behind the "Customise" button you can let the installer initialise `conda` for your shell.
    3. **Verify Installation** in a new terminal:
        ```bash
        conda --version
        ```

    </div>

=== "Ubuntu"

    <div class="steps-list" markdown>

    1. **Download** the installer script from the terminal:
        ```bash
        wget "https://github.com/conda-forge/miniforge/releases/latest/download/Miniforge3-$(uname)-$(uname -m).sh"
        ```

    2. **Run the Installer**:
        ```bash
        bash Miniforge3-$(uname)-$(uname -m).sh
        ```

    3. **Follow the prompts**: Accept the license terms, specify an installation path, and allow the installer to initialise `conda`.

    4. **Activate changes**:
        ```bash
        source ~/.bashrc
        ```

    </div>

### 2. Create and manage a Conda environment

1. **Create a new environment**:
   Use the following command to create a new environment. Replace `myenv` with the name of your environment:
   ```bash
   conda create --name myenv python=3.11
   ```

2. **Activate the environment**:
   ```bash
   conda activate myenv
   ```

3. **Install packages**:
   Install necessary packages, e.g., `numpy`, `pandas`, and `matplotlib`:
   ```bash
   conda install numpy pandas matplotlib
   ```

4. **Export environment for reproducibility**:
   Save your environment to a file:
   ```bash
   conda env export > environment.yml
   ```
   This allows others to recreate your environment with:
   ```bash
   conda env create -f environment.yml
   ```

---

## Setting up Spyder for Python projects

Spyder is a powerful IDE for scientific programming in Python. Here's how to set it up:

Spyder is the editor these pages use for Python analysis. For web experiments (HTML and JavaScript), see the editor tip on [Online experiments with jsPsych](../behaviour/experimental-setup/pavlovia-jspsych.md#the-ideal-workflow).

### 1. Install Spyder

```bash
conda install spyder
```

Install Spyder once, in an environment of its own or with the [standalone installer](https://docs.spyder-ide.org/current/installation.html). You do not need it in every project environment.

### 2. Create a project in Spyder

??? question "Why use Spyder projects?"
    Using a project allows Spyder to set the root folder for your scripts. This means that all imports and file paths are relative to this root, simplifying package management and file organization.

1. **Create a New Project**:
    - Go to `Projects > New Project` in Spyder.
    - Select a directory to store your project files.
    - Spyder will set this folder as the root for relative imports.

2. **Organize your project**:
    - Use the [folder structure](index.md#1-folder-structure) of the Coding practices page.

3. **Use your project environment in Spyder**:
    - Install `spyder-kernels` in the project environment: `conda install -c conda-forge spyder-kernels`.
    - Go to `Tools > Preferences > Python Interpreter` and select the interpreter of that environment.
    - Restart the kernel (`Consoles > Restart kernel`).

---

## Understanding your code in Spyder

Spyder offers powerful tools for debugging, understanding, and navigating your code. Here's an in-depth guide on how to leverage these features, with examples to make each step clear and actionable.

### Viewing all panes in Spyder

Before diving into debugging and navigation, it's important to set up your Spyder workspace for maximum efficiency. Spyder's default layout includes several panes that provide valuable insights into your code's execution and structure.

1. **Accessing the view menu**:
    - Go to `View > Panes` to see a list of available panes.
    - The most useful panes include:
        - **Editor**: This is where you write your code.
        - **IPython Console**: Allows you to run commands interactively.
        - **Variable Explorer**: Displays all variables in your current environment.
        - **Documentation**: Shows documentation for selected functions and objects.
        - **File Explorer**: Browse files and folders in your working directory.

2. **Enable recommended panes**:
    - Ensure that the **Variable Explorer**, **IPython Console**, **Breakpoints**, and **Documentation** panes are enabled.
    - This setup will help you keep track of variables, navigate breakpoints, and access function documentation easily.

![Spyder Panes](../../assets/spyder_panes.png)

### Debugging with breakpoints

Using breakpoints and Spyder's debugging tools allows you to:

- **Pause code execution** and inspect variables at critical points.
- **Step through code line-by-line** to understand how each operation transforms the data.
- **Use the Variable Explorer** for a visual overview of complex data structures.
- **Run quick checks** in the IPython console for on-the-fly validation.

These tools are crucial for identifying and fixing bugs in your scripts, whether you're working with simple calculations or more complex data processing tasks. By mastering them, you'll save time and gain deeper insights into your code's behaviour.

??? example "Step-by-step debugging walkthrough"

    Let's say you have a script that generates some random numbers, processes them by applying a mathematical operation, and then plots the result. You want to ensure that the numbers are correctly generated and processed before they are plotted. Here's how you can use breakpoints to achieve this:

    ```python
    import numpy as np
    import matplotlib.pyplot as plt

    # Generate random data
    data = np.random.rand(100)

    # Process data: apply a mathematical operation
    processed_data = data * 2 + 5

    # Plot data
    plt.plot(processed_data)
    plt.title('Processed Data')
    plt.show()
    ```

??? steps "Adding a breakpoint"

    - **Set a breakpoint** on the line where `processed_data` is calculated by clicking in the left margin next to the line or using:
        - **Windows/Linux**: `Ctrl + B`
        - **Mac**: `Cmd + B`

    The line will be highlighted in red, indicating that the breakpoint is active.

    **Why use this?**: This breakpoint allows you to pause before `processed_data` is calculated, so you can inspect the `data` values and verify that the generated numbers look as expected before the transformation is applied.

??? steps "Running code in debug mode"

    **Start debugging** by clicking the "Debug" button :material-play-pause: in the Spyder toolbar.

    - The execution will pause when it reaches the breakpoint on `processed_data = data * 2 + 5`.

    - Once paused, you can:
        - **Step into a function** (`Ctrl + F11`): This allows you to step inside any function calls to see how they operate internally.
        - **Step over** (`Ctrl + F10`): This moves to the next line without diving into the details of function calls—ideal for quickly advancing through simpler lines.
        - **Continue** (`Ctrl + F12`): Resumes execution until the next breakpoint or the end of the script.

    **Why use this?**: Step-by-step execution helps you isolate logical errors or verify how variables change through different stages, especially when debugging a transformation or complex calculation.

??? steps "Inspecting variables during debugging"

    - With the code paused at the breakpoint, use the **Variable Explorer** to examine the contents of `data`:
        - Look at the array of generated numbers to ensure they are within the expected range (0 to 1 since `np.random.rand()` generates random floats).
        - After confirming the raw `data`, proceed with the next step to see how `processed_data` changes.

    - **Double-click** on `data` in the Variable Explorer to open a detailed view, allowing you to see the entire array and verify its values.

    - **Use the Variable Explorer for quick checks**: It's a faster way to spot-check variables rather than adding numerous print statements.

    **Why use this?**: It allows you to visually inspect the contents of arrays, lists, or other data structures without needing to add print statements. This can be especially useful for quickly understanding the state of your data at different points.

    ![Spyder Breakpoints](../../assets/spyder_breakpoint.png)

??? steps "Using the console for interactive debugging"

    - While debugging, you can interact with variables directly in the **IPython console** to verify specific values or perform calculations without modifying the script.

    - **Example**: To see the first few values of `data`, type:
        ```python
        print(data[:10])
        ```
        This will print the first 10 values of the `data` array in the console, allowing you to confirm that the random numbers are as expected.

    - **Another Example**: Check the shape of `data` to ensure it has the correct number of elements:
        ```python
        data.shape
        ```

    **Why use this?**: This feature allows you to perform ad-hoc checks on variables or run quick tests without altering your script, which is useful for exploring potential issues during debugging.

!!! tip "Best practices for debugging"
    - **Use breakpoints strategically**: Place breakpoints at critical points in your code to verify data at those stages.
    - **Step through loops**: Use "Step Over" and "Step Into" to see how data changes inside loops.
    - **Log important values**: If you're debugging a specific issue, add print statements to log values at various points.

### Navigating code with "Go to definition"

Spyder makes it easy to navigate large codebases and understand how functions, classes, and variables are connected. Using features like "Go to definition," "Find references", object inspection, and the Documentation Viewer, you can explore and manage complex projects more efficiently.

The **Go to definition** feature allows you to quickly jump to where a function, class, or variable is defined. This is especially useful when working with large scripts or when using functions imported from other files or libraries. Instead of scrolling through the code to find a definition, you can directly jump to it.

- **How to use**: Right-click on the function or class name and select "Go to Definition" or use the shortcut:
  - **Windows/Linux**: `Ctrl + G`
  - **Mac**: `Cmd + G`

- **Why use this?**: This feature saves time and makes it easier to understand how a function or class is implemented without losing context in your main script.

!!! example "Example scenario: Navigating a machine learning pipeline"
    Suppose you have a script with multiple functions for data cleaning, feature extraction, model training, and evaluation. Using "Go to Definition," you can quickly jump between functions to understand the flow of your code.

    ```python
    def clean_data(df):
        # Data cleaning logic
        return df

    def extract_features(df):
        # Feature extraction logic
        return features

    def train_model(features):
        # Model training logic
        return model

    # Main script
    data = clean_data(data)
    features = extract_features(data)
    model = train_model(features)
    ```

    - **Scenario**: You want to see the logic inside `clean_data` while working on the main script.
        - Highlight and right-click on `clean_data` and select "Go to Definition."
        - Spyder will take you directly to where `clean_data` is defined, allowing you to review the function without scrolling.

    ![Spyder Go To Definition](../../assets/spyder_definition.png)

!!! tip "Pro tips for code navigation"
    - **Use "Go to definition" to trace complex functions**: This helps you see the original implementation without scrolling through files.

### Inspecting objects

Spyder's object inspection feature allows you to explore the attributes and methods of objects directly within the editor. This is particularly useful when working with unfamiliar libraries or custom classes, as it enables you to see what functions or properties are available and how to use them. This feature can be a lifesaver when you encounter a function with unclear parameters or complex behaviour.

- **How to use**: Select an object or function in the editor and press:
  - **Windows/Linux**: `Ctrl + I`
  - **Mac**: `Cmd + I`

- **Why use this?**: This feature provides a quick way to understand the capabilities and usage of an object or method without needing to look up documentation online. It can save time when learning new libraries or debugging issues with complex data structures.

!!! example "Example scenario: Inspecting a NumPy function"
    Suppose you want to generate a set of random integers using the `np.random.randint` function, but you're not sure about its input arguments and what it returns. You can use Spyder's object inspection to quickly get this information without leaving the IDE.

    ```python
    import numpy as np

    # Generate random integers between 0 and 10
    random_numbers = np.random.randint(0, 10, size=100)
    ```

    - **Scenario**: You want to know what arguments `np.random.randint` accepts and how to use it properly (e.g., what is `size`, and can you generate a 2D array?).

    - **Step 1: Select the Function**: Highlight `np.random.randint` in the editor.

    - **Step 2: Press the Shortcut**: Use `Ctrl + I` (Windows/Linux) or `Cmd + I` (Mac) to bring up the documentation in the **Help pane**.

    - **What You See**: The documentation for `np.random.randint` appears, showing:
        - **Input Arguments/Parameters**: The range of integers (`low` and `high`), `size` for specifying the shape of the output array, and other optional parameters.
        - **Description**: An explanation of what the function does—generating random integers within a specified range.
        - **Returns**: Information on what the function outputs (an array of integers).
        - **Examples**: If available, code snippets showing how to use the function.

    - **Why use this?**: This allows you to quickly understand how to use `np.random.randint` without having to search online. You can verify if the function supports multi-dimensional arrays by checking the `size` parameter.

---

!!! info "Next steps"
    Now that your environment is set up, learn how to use [version control](version-control.md) with Git and GitHub to track changes and collaborate on your projects.
