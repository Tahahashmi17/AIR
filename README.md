# AI ReVision for Forensic Imaging (Python/Flask Version)

This application assists forensic experts by generating realistic human facial images from sketches, blurred photos, or textual descriptions using the Gemini API.

## Setup Instructions

1.  **Create a Virtual Environment:**
    It's highly recommended to use a virtual environment to manage project dependencies.

    ```bash
    python -m venv venv
    ```
    Activate it:
    -   **Windows:** `.\venv\Scripts\activate`
    -   **macOS/Linux:** `source venv/bin/activate`

2.  **Install Dependencies:**
    Install all the required Python packages using pip.

    ```bash
    pip install -r requirements.txt
    ```

3.  **Configure Environment Variables:**
    Create a `.env` file in the root of the project by copying the example file.

    ```bash
    cp .env.example .env
    ```
    Now, open the `.env` file and add your Google Gemini API key:

    ```
    API_KEY="YOUR_GEMINI_API_KEY_HERE"
    FLASK_APP=app.py
    FLASK_DEBUG=1
    ```

## Running the Application

### 1. Using the Command Line

With your virtual environment activated, you can run the app using the Flask CLI:

```bash
flask run
```

The application will be available at `http://127.0.0.1:5000`.

### 2. Using VS Code Debugger

This project is pre-configured for easy debugging in Visual Studio Code.

1.  Open the project folder in VS Code.
2.  Make sure you have the official Python extension installed.
3.  Select your `venv` as the Python interpreter.
4.  Go to the "Run and Debug" panel (Ctrl+Shift+D).
5.  Click the green play button next to "Python: Flask".

The application will start, and you can set breakpoints in the Python code.
