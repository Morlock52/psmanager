# PS Manager -- Training Guide

> **PowerShell Script Manager v1.0**
> Comprehensive User Training Documentation
>
> Last Updated: February 2026

---

## Table of Contents

- [Part 1: Getting Started (Beginner)](#part-1-getting-started-beginner)
  - [1.1 System Requirements](#11-system-requirements)
  - [1.2 Installation](#12-installation)
  - [1.3 First Launch Walkthrough](#13-first-launch-walkthrough)
  - [1.4 Understanding the Interface](#14-understanding-the-interface)
  - [1.5 Your First AI Conversation](#15-your-first-ai-conversation)
- [Part 2: Core Features Training](#part-2-core-features-training)
  - [2.1 Chat Interface Deep Dive](#21-chat-interface-deep-dive)
  - [2.2 Script Execution Training](#22-script-execution-training)
  - [2.3 Script Library Training](#23-script-library-training)
- [Part 3: Advanced Usage](#part-3-advanced-usage)
  - [3.1 Prompt Engineering for Complex Scripts](#31-prompt-engineering-for-complex-scripts)
  - [3.2 Multi-Step Script Development](#32-multi-step-script-development)
  - [3.3 Debugging with AI Assistance](#33-debugging-with-ai-assistance)
  - [3.4 Optimizing Slow Scripts](#34-optimizing-slow-scripts)
  - [3.5 Working with PowerShell Modules](#35-working-with-powershell-modules)
  - [3.6 Best Practices for Script Management](#36-best-practices-for-script-management)
- [Part 4: Tips and Tricks](#part-4-tips-and-tricks)
  - [4.1 Keyboard Shortcuts](#41-keyboard-shortcuts)
  - [4.2 Power User Workflows](#42-power-user-workflows)
  - [4.3 Common Pitfalls and How to Avoid Them](#43-common-pitfalls-and-how-to-avoid-them)
  - [4.4 Performance Tips](#44-performance-tips)
  - [4.5 Security Best Practices](#45-security-best-practices)
- [Part 5: Troubleshooting](#part-5-troubleshooting)
  - [5.1 Chat Not Responding](#51-chat-not-responding)
  - [5.2 Script Will Not Run](#52-script-will-not-run)
  - [5.3 Cannot Find pwsh](#53-cannot-find-pwsh)
  - [5.4 Connection Errors](#54-connection-errors)
  - [5.5 Performance Issues](#55-performance-issues)
- [Appendices](#appendices)
  - [Appendix A: Glossary of Terms](#appendix-a-glossary-of-terms)
  - [Appendix B: PowerShell Quick Reference](#appendix-b-powershell-quick-reference)
  - [Appendix C: AI Prompt Templates](#appendix-c-ai-prompt-templates)
  - [Appendix D: Frequently Asked Questions](#appendix-d-frequently-asked-questions)

---

# Part 1: Getting Started (Beginner)

Welcome to PS Manager -- a cyberpunk-themed, AI-powered workbench for generating, running, debugging, and organizing PowerShell scripts. This section will walk you through everything you need to go from zero to running your first AI-generated script.

---

## 1.1 System Requirements

Before installing PS Manager, ensure your system meets the following requirements.

### Minimum Requirements

| Component        | Requirement                                |
|------------------|--------------------------------------------|
| Operating System | Windows 10/11, macOS 12+, or Linux (Ubuntu 20.04+) |
| Node.js          | v18.0 or higher (v20+ recommended)         |
| PowerShell       | PowerShell 7+ (`pwsh`) -- cross-platform   |
| Git              | v2.30 or higher                            |
| Browser          | Chrome, Firefox, Edge, or Safari (latest)  |
| Memory           | 4 GB RAM minimum, 8 GB recommended         |
| Disk Space       | 500 MB for application and dependencies    |
| Network          | Internet connection (for AI API calls)      |

### Required API Key

PS Manager uses the Anthropic Claude API (Claude Sonnet 4.5) for AI-powered script generation. You will need:

- An Anthropic API key (obtain one at https://console.anthropic.com)
- A funded Anthropic account with API access

### Verify Your Prerequisites

Open a terminal and run these commands to check your system:

```
node --version          # Should show v18.x.x or higher
pwsh --version          # Should show 7.x.x or higher
git --version           # Should show 2.30.x or higher
```

```
+---------------------------------------------------------------+
|  Terminal                                                      |
|---------------------------------------------------------------|
|  $ node --version                                              |
|  v20.11.0                                                      |
|                                                                |
|  $ pwsh --version                                              |
|  PowerShell 7.4.1                                              |
|                                                                |
|  $ git --version                                               |
|  git version 2.43.0                                            |
|                                                                |
|  All checks passed -- you are ready to install.                |
+---------------------------------------------------------------+
```

If any of these commands fail, refer to [Section 5.3: Cannot Find pwsh](#53-cannot-find-pwsh) for installation instructions.

---

## 1.2 Installation

### Step 1: Clone the Repository

```bash
git clone <repository-url> psmanager
cd psmanager
```

### Step 2: Install Dependencies

```bash
npm install
```

```
+---------------------------------------------------------------+
|  Terminal                                                      |
|---------------------------------------------------------------|
|  $ npm install                                                 |
|  added 344 packages in 12s                                     |
|                                                                |
|  Dependencies installed:                                       |
|    @anthropic-ai/sdk    - Claude AI provider                   |
|    @monaco-editor/react - Code editor engine                   |
|    better-sqlite3       - Local database                       |
|    drizzle-orm          - Database ORM                         |
|    lucide-react         - UI icons                             |
|    next 16.1.6          - Web framework                        |
|    react 19.2.3         - UI library                           |
+---------------------------------------------------------------+
```

### Step 3: Configure Your API Key

Create or edit the `.env.local` file in the project root:

```bash
# Create the environment file
echo "ANTHROPIC_API_KEY=sk-ant-your-api-key-here" > .env.local
```

Replace `sk-ant-your-api-key-here` with your actual Anthropic API key.

**IMPORTANT:** Never commit your `.env.local` file to version control. It is already listed in `.gitignore`.

### Step 4: Start the Development Server

```bash
npm run dev
```

```
+---------------------------------------------------------------+
|  Terminal                                                      |
|---------------------------------------------------------------|
|  $ npm run dev                                                 |
|                                                                |
|  > psmanager@0.1.0 dev                                         |
|  > next dev                                                    |
|                                                                |
|   Next.js 16.1.6                                               |
|   - Local:    http://localhost:3000                             |
|   - Network:  http://192.168.1.100:3000                        |
|                                                                |
|   Ready in 2.3s                                                |
+---------------------------------------------------------------+
```

### Step 5: Open in Your Browser

Navigate to `http://localhost:3000` in your browser. You should see the PS Manager welcome screen with the Matrix rain animation and the PS MGR ASCII art logo.

---

## 1.3 First Launch Walkthrough

When you first open PS Manager, you will see the boot sequence and welcome screen:

```
+---------------------------------------------------------------------+
|  PS Manager - AI PowerShell Script Manager                          |
|---------------------------------------------------------------------|
| +--------+ +-----------------------------------------------+ +----+ |
| |        | |                                               | |    | |
| | NEW    | |  ██████╗ ███████╗    ███╗   ███╗ ██████╗ ██████╗     | |
| | CHAT   | |  ██╔══██╗██╔════╝    ████╗ ████║██╔════╝ ██╔══██╗    | |
| |        | |  ██████╔╝███████╗    ██╔████╔██║██║  ███╗██████╔╝    | |
| | > CHAT | |  ██╔═══╝ ╚════██║    ██║╚██╔╝██║██║   ██║██╔══██╗   | |
| |   LIB  | |  ██║     ███████║    ██║ ╚═╝ ██║╚██████╔╝██║  ██║   | |
| |   CFG  | |  ╚═╝     ╚══════╝    ╚═╝     ╚═╝ ╚═════╝ ╚═╝  ╚═╝ | |
| |        | |                                               |      | |
| |        | |       POWERSHELL SCRIPT MANAGER               |      | |
| | //     | |                                               |      | |
| | RECENT | |  > Initializing AI PowerShell interface...    |      | |
| |        | |  > Loading neural networks... OK              |      | |
| |        | |  > Connecting to script engine... OK          |      | |
| |        | |  > System ready.                              |      | |
| |        | |                                               |      | |
| |        | |  [> Generate]  [> Debug]  [> Explain]         |      | |
| |        | |                                               |      | |
| +--------+ +-----------------------------------------------+ +----+ |
| PS_MGR v1.0 // CYBERPUNK_MODE                                      |
+---------------------------------------------------------------------+
```

The boot sequence plays automatically with a typewriter effect:

1. "Initializing AI PowerShell interface..." appears first
2. "Loading neural networks... OK" appears 400ms later
3. "Connecting to script engine... OK" appears 400ms after that
4. "System ready." confirms everything is working

After the boot sequence completes, three quick-action buttons appear at the bottom: **Generate**, **Debug**, and **Explain**. These are shortcuts that pre-fill your prompt with common templates.

---

## 1.4 Understanding the Interface

PS Manager has a three-panel layout designed for efficient script development. Let us break down each section.

### Interface Overview

```
+---------------------------------------------------------------------+
|                        PS Manager v1.0                               |
|---------------------------------------------------------------------|
|          |                                |                          |
| SIDEBAR  |         MAIN PANEL            |     OUTPUT PANEL         |
| (264px)  |        (flexible)              |      (384px)             |
|          |                                |                          |
| +------+ | +----------------------------+ | +----------------------+ |
| |NEW   | | |                            | | | [*] [*] [*]          | |
| |CHAT  | | |   Chat messages appear     | | | pwsh -- execution    | |
| |      | | |   here in sequence         | | |                      | |
| |>CHAT | | |                            | | | EXECUTING...         | |
| | LIB  | | |   User messages: cyan      | | |  -or-                | |
| | CFG  | | |   AI messages: green       | | | [EXIT 0] OK -- 42ms  | |
| |      | | |   Code blocks: bordered    | | |  -or-                | |
| |//    | | |                            | | | [EXIT 1] FAIL        | |
| |RECENT| | |                            | | |                      | |
| |      | | |   [Auto-scrolls to bottom] | | | stdout (green text)  | |
| | chat1| | |                            | | | stderr (magenta text)| |
| | chat2| | +----------------------------+ | |                      | |
| | chat3| | | > Enter command...   [Send]| | |            [X] Close | |
| +------+ | +----------------------------+ | +----------------------+ |
| v1.0     |                                |                          |
+---------------------------------------------------------------------+
```

### Panel 1: Sidebar (Left)

The sidebar is 264 pixels wide and contains:

- **NEW_CHAT button** -- Starts a fresh conversation. Click this whenever you want to begin a new topic.
- **Navigation buttons:**
  - **CHAT** -- The AI conversation interface (marked with `>` when active)
  - **LIBRARY** -- Your saved script collection
  - **CONFIG** -- Settings panel (coming soon)
- **// RECENT section** -- Lists your recent conversations. Click any conversation to reload it. Hover to reveal a delete button (magenta trash icon).
- **Version indicator** -- Shows "PS_MGR v1.0 // CYBERPUNK_MODE" at the bottom.

### Panel 2: Main Panel (Center)

The main panel fills all available horizontal space and switches between views:

- **Chat View** -- The default. Shows the AI conversation with messages, code blocks, and the input bar at the bottom.
- **Library View** -- Shows your saved scripts with search functionality.
- **Settings View** -- Placeholder for future configuration options.

### Panel 3: Output Panel (Right)

The output panel is 384 pixels wide and **only appears when a script is executed**. It shows:

- **Terminal title bar** -- Three colored dots (magenta, amber, green) mimicking a terminal window, with "pwsh -- execution" label.
- **Status bar** -- Shows one of three states:
  - Amber spinning icon: "EXECUTING..."
  - Green checkmark: "[EXIT 0] OK -- {duration}ms"
  - Magenta X: "[EXIT {code}] FAIL"
- **Output area** -- Displays stdout in green and stderr in magenta.
- **Control buttons** -- Kill button (square icon, magenta) during execution, and Close button (X) to dismiss.

### Color System

PS Manager uses a cyberpunk color palette throughout:

| Color   | Hex Code  | Usage                                      |
|---------|-----------|--------------------------------------------|
| Green   | `#00ff41` | Primary UI, stdout, success states, AI text|
| Cyan    | `#00d4ff` | User messages, tags, secondary accents     |
| Magenta | `#ff00ff` | Errors, stderr, delete actions, warnings   |
| Amber   | `#ffb800` | Running state, execution confirm, Run button|
| Deep BG | `#0a0a0f` | Main background                            |

### Visual Effects

The interface includes several cyberpunk visual effects:

- **Matrix Rain** -- Falling characters in the background of the welcome screen. Changes color based on app state (green for idle, amber for running, magenta for errors).
- **Glitch Text** -- The "POWERSHELL SCRIPT MANAGER" title shimmers with cyan/magenta text shadows. Hover to intensify the effect.
- **Scanlines** -- Subtle horizontal lines overlaid on code blocks for a CRT monitor aesthetic.
- **Neon Pulse** -- The Send button gently pulses with a green glow when a message is ready to send.
- **Breathing Border** -- Active sidebar items have a slowly pulsing green border.
- **Slide-in Glitch** -- Sidebar conversation items slide in with a brief blur effect.

All animations respect the `prefers-reduced-motion` system setting. If you have reduced motion enabled in your OS, all animations will be disabled automatically.

---

## 1.5 Your First AI Conversation

Let us walk through your first complete interaction with PS Manager, from asking a question to running the generated script.

### Example 1: List All Running Services

**Goal:** Ask the AI to write a script that lists all running services on your machine.

**Step 1: Click in the input bar**

The input bar is at the bottom of the chat panel. You will see a `>` prompt character and placeholder text "Enter command..."

```
+-----------------------------------------------------+
| > Enter command...                            [Send] |
+-----------------------------------------------------+
```

**Step 2: Type your request**

Type: `Write a script that lists all running services`

```
+-----------------------------------------------------+
| > Write a script that lists all running services [>>]|
+-----------------------------------------------------+
```

The Send button (arrow icon) will light up with a green neon glow, indicating your message is ready to send.

**Step 3: Send the message**

Press **Enter** or click the **Send** button. Two things happen simultaneously:

1. Your message appears in the chat as a cyan-bordered bubble on the right side.
2. The AI begins generating a response, shown by a blinking green cursor on the left side.

```
+----------------------------------------------------------+
|                                                          |
|                                                          |
|               Write a script that lists all    [USER]    |
|               running services                           |
|                                                          |
| [AI]                                                     |
| Here is a PowerShell script that lists all               |
| running services on your machine:                        |
|                                                          |
| +------------------------------------------------------+ |
| | [powershell]                    [Copy] [Run] [Save]  | |
| |------------------------------------------------------| |
| | # Get all running services                           | |
| | Get-Service | Where-Object {                         | |
| |     $_.Status -eq 'Running'                          | |
| | } | Select-Object Name, DisplayName, Status |        | |
| |   Format-Table -AutoSize                             | |
| +------------------------------------------------------+ |
|                                                          |
| This script uses `Get-Service` to retrieve all           |
| services, filters for those with a `Running`             |
| status, selects the relevant properties, and             |
| formats the output as a clean table.                     |
|                                                          |
+----------------------------------------------------------+
```

**Step 4: Review the code block**

The AI response includes a code block with a `[powershell]` language tag. Above the code, you will see three action buttons:

- **Copy** (clipboard icon) -- Copies the script to your clipboard. Shows a checkmark for 2 seconds after copying.
- **Run** (play icon) -- Executes the script on your machine. Turns amber on hover.
- **Save** (save icon) -- Saves the script to your library. Turns cyan on hover.

**Step 5: Run the script**

Click the **Run** button (play icon). A confirmation modal appears:

```
+----------------------------------------------------------+
|  /!\  CONFIRM EXECUTION                             [X]  |
|----------------------------------------------------------|
|  // Review script before executing on local machine:     |
|                                                          |
|  +----------------------------------------------------+  |
|  | # Get all running services                         |  |
|  | Get-Service | Where-Object {                       |  |
|  |     $_.Status -eq 'Running'                        |  |
|  | } | Select-Object Name, DisplayName, Status |      |  |
|  |   Format-Table -AutoSize                           |  |
|  +----------------------------------------------------+  |
|                                                          |
|                            [CANCEL]    [> EXECUTE]       |
+----------------------------------------------------------+
```

This is a safety feature. Every script must be explicitly confirmed before it runs. Read the script carefully before clicking EXECUTE.

**Step 6: Confirm execution**

Click **EXECUTE**. The confirmation modal closes and the Output Panel slides in from the right:

```
+----------------------------------------------------------+
| [*] [*] [*]   pwsh -- execution                         |
|----------------------------------------------------------|
| [spinner] EXECUTING...                                   |
|----------------------------------------------------------|
|                                                          |
| Name                     DisplayName              Status |
| ----                     -----------              ------ |
| AudioSrv                 Windows Audio            Running|
| BrokerInfrastructure     Background Tasks Infra.. Running|
| CryptSvc                 Cryptographic Services   Running|
| Dhcp                     DHCP Client              Running|
| ...                                                      |
|                                                          |
+----------------------------------------------------------+
```

**Step 7: Review the output**

When the script completes, the status bar changes from "EXECUTING..." to either:

- **Green checkmark with "[EXIT 0] OK -- {time}ms"** -- The script ran successfully.
- **Magenta X with "[EXIT {code}] FAIL"** -- The script encountered an error.

```
+----------------------------------------------------------+
| [*] [*] [*]   pwsh -- execution              [Kill] [X] |
|----------------------------------------------------------|
| [checkmark] [EXIT 0] OK -- 342ms                        |
|----------------------------------------------------------|
|                                                          |
| Name                     DisplayName              Status |
| ----                     -----------              ------ |
| AudioSrv                 Windows Audio            Running|
| BrokerInfrastructure     Background Tasks Infra.. Running|
| CryptSvc                 Cryptographic Services   Running|
| Dhcp                     DHCP Client              Running|
| Dnscache                 DNS Client               Running|
| EventLog                 Windows Event Log        Running|
| LanmanServer             Server                   Running|
| LanmanWorkstation        Workstation              Running|
| ...                                                      |
+----------------------------------------------------------+
```

**Step 8: Save the script (optional)**

If you are happy with the script, go back to the chat panel and click the **Save** button (save icon) on the code block. A browser dialog will ask you for a name:

```
+------------------------------------------+
|  Script name:                            |
|  [List Running Services____________]     |
|                                          |
|           [Cancel]    [OK]               |
+------------------------------------------+
```

Type a descriptive name like "List Running Services" and click OK. The script is now saved to your library.

**Congratulations!** You have completed your first full workflow: Ask, Review, Run, and Save.

---

# Part 2: Core Features Training

---

## 2.1 Chat Interface Deep Dive

The chat interface is the centerpiece of PS Manager. It is where you interact with the AI to generate, explain, debug, and optimize PowerShell scripts.

### How the AI Works

PS Manager uses Claude Sonnet 4.5 as its AI engine. The AI is configured with a specialized system prompt that makes it an expert in:

- Writing clean, well-commented PowerShell code
- Using approved PowerShell verbs (Get-, Set-, New-, Remove-, etc.)
- Including error handling with try/catch blocks
- Using parameter blocks for reusable scripts
- Following PowerShell best practices and style guidelines

Every response from the AI uses fenced code blocks with the `powershell` language tag, which triggers the action buttons (Copy, Run, Save) to appear.

### How to Write Effective Prompts

The quality of the AI's output depends heavily on your prompt. Here are guidelines for each scenario:

#### For Script Generation

Be specific about what you want. Include details about:
- The exact task or goal
- Input data format (if applicable)
- Desired output format
- Any constraints or requirements
- Target environment (if relevant)

**Weak prompt:**
```
Make a script for files
```

**Strong prompt:**
```
Write a PowerShell script that finds all files larger than 100MB
in C:\Users, sorts them by size descending, and outputs a table
showing the file path, size in MB, and last modified date.
Include error handling for permission-denied folders.
```

#### For Script Explanation

Paste the script inside a code block and ask for a specific level of detail:

```
Explain this PowerShell script line by line. I am new to
PowerShell and need to understand each cmdlet and parameter:

```powershell
Get-ChildItem -Path C:\ -Recurse -File |
    Where-Object { $_.Length -gt 1GB } |
    Sort-Object Length -Descending |
    Select-Object FullName, @{N='SizeGB';E={[math]::Round($_.Length/1GB,2)}}
`` `
```

#### For Script Debugging

Include both the script AND the error message:

```
Debug this PowerShell script. It throws an error when I run it:

Script:
```powershell
$users = Get-ADUser -Filter * -Property LastLogon
$users | Where-Object { $_.LastLogon -lt (Get-Date).AddDays(-90) }
`` `

Error:
"Get-ADUser: The term 'Get-ADUser' is not recognized as the
name of a cmdlet"
```

#### For Script Optimization

Describe what is slow and provide context about the dataset:

```
Optimize this PowerShell script. It currently takes 45 minutes
to process 50,000 files across a network share:

```powershell
Get-ChildItem -Path \\server\share -Recurse | ForEach-Object {
    $hash = Get-FileHash $_.FullName -Algorithm SHA256
    [PSCustomObject]@{ File = $_.FullName; Hash = $hash.Hash }
} | Export-Csv -Path results.csv
`` `
```

### Example Prompts for Different Scenarios

Here are ready-to-use example prompts organized by category:

**System Administration:**
```
Write a script that checks disk space on all drives, highlights
any drive over 85% usage in red, and sends an email alert if
any drive exceeds 90% capacity.
```

**Active Directory:**
```
Write a script that creates a new AD user with the following
attributes: first name, last name, department, and manager.
It should generate the username from first initial + last name,
create a random initial password, and add the user to the
appropriate department security group.
```

**File Management:**
```
Write a script that monitors a folder for new CSV files,
validates that each CSV has the required columns (Name, Email,
Department), logs any validation errors, and moves valid files
to a "processed" subfolder.
```

**Network Operations:**
```
Write a script that pings a list of servers from a text file,
reports which ones are online and offline, measures response
time, and exports results to an HTML report with color coding.
```

### Working with Conversation History

Every conversation is automatically saved to the local SQLite database. This means:

- **Persistent context** -- When you continue a conversation, the AI remembers everything discussed previously.
- **Full history** -- All messages (yours and the AI's) are preserved.
- **Conversation titles** -- Automatically generated from the first 50 characters of your first message.

### Managing Multiple Conversations

```
+--------+
| NEW    |  <-- Click to start a fresh conversation
| CHAT   |
|        |
| > CHAT |
|   LIB  |
|   CFG  |
|        |
| //     |
| RECENT |
|        |
| > List |  <-- Active conversation (green, left border)
|   running|
|   services|
|        |
|   Debug |  <-- Previous conversation (dimmed)
|   network|
|   scan  |
|        |
|   Create|  <-- Another previous conversation
|   user  |
|   script|
+--------+
```

- Click any conversation in the RECENT list to switch to it.
- Hover over a conversation to reveal the **delete** button (magenta trash icon).
- Click **NEW_CHAT** to start fresh without losing your previous conversations.
- Conversations are sorted by most recently updated.

### Chat Message Types

Messages in the chat have distinct visual styling:

```
+----------------------------------------------------------+
|                                                          |
|                     Your message here          [USER]    |
|                     (cyan border, right-aligned)         |
|                                                          |
| [AI]                                                     |
| AI response here                                         |
| (green left border, left-aligned)                        |
|                                                          |
| +------------------------------------------------------+ |
| | [powershell]                    [Copy] [Run] [Save]  | |
| |------------------------------------------------------| |
| | # Code appears with syntax coloring                  | |
| | # Green text on deep dark background                 | |
| | # Scanline overlay for CRT effect                    | |
| +------------------------------------------------------+ |
|                                                          |
| More AI explanation text here...                         |
|                                                          |
+----------------------------------------------------------+
```

- **User messages** appear on the right with a cyan border and cyan text.
- **AI messages** appear on the left with a green left border and light gray text.
- **Code blocks** are embedded within AI messages, with a dark background, green code text, scanline overlay, and action buttons in the header.

### Streaming Responses

AI responses stream in token by token, giving you real-time feedback. While the AI is generating:

- A blinking green cursor appears below the latest message.
- The chat input is disabled (grayed out).
- The application enters "streaming" mode, which changes the Matrix rain animation speed and intensity.

You cannot send another message until the current response completes.

### Example 2: Generating a Disk Space Report

**Step 1:** Type in the chat input:

```
Write a PowerShell script that checks disk space on all local
drives, calculates the percentage used, and outputs a formatted
table. Flag any drive over 80% as a warning.
```

**Step 2:** The AI responds with something like:

```
+----------------------------------------------------------+
|                                                          |
| [AI]                                                     |
| Here is a PowerShell script that reports disk space      |
| usage with warning indicators:                           |
|                                                          |
| +------------------------------------------------------+ |
| | [powershell]                    [Copy] [Run] [Save]  | |
| |------------------------------------------------------| |
| | # Disk Space Report with Warnings                    | |
| | $drives = Get-PSDrive -PSProvider FileSystem |       | |
| |     Where-Object { $_.Used -ne $null }               | |
| |                                                      | |
| | $report = foreach ($drive in $drives) {              | |
| |     $total = $drive.Used + $drive.Free               | |
| |     $percentUsed = [math]::Round(                    | |
| |         ($drive.Used / $total) * 100, 1              | |
| |     )                                                | |
| |     $status = if ($percentUsed -gt 80) {             | |
| |         "WARNING"                                    | |
| |     } else { "OK" }                                  | |
| |                                                      | |
| |     [PSCustomObject]@{                               | |
| |         Drive    = $drive.Name                       | |
| |         UsedGB   = [math]::Round(                    | |
| |             $drive.Used / 1GB, 2)                    | |
| |         FreeGB   = [math]::Round(                    | |
| |             $drive.Free / 1GB, 2)                    | |
| |         TotalGB  = [math]::Round($total / 1GB, 2)   | |
| |         PctUsed  = "$percentUsed%"                   | |
| |         Status   = $status                           | |
| |     }                                                | |
| | }                                                    | |
| |                                                      | |
| | $report | Format-Table -AutoSize                     | |
| +------------------------------------------------------+ |
|                                                          |
| The script retrieves all filesystem drives, calculates   |
| percentage usage, and flags any drive over 80% used      |
| with a "WARNING" status indicator.                       |
|                                                          |
+----------------------------------------------------------+
```

**Step 3:** Click **Run**, review in the confirmation modal, and click **EXECUTE**.

**Step 4:** Output appears in the Output Panel:

```
+----------------------------------------------------------+
| [checkmark] [EXIT 0] OK -- 127ms                        |
|----------------------------------------------------------|
|                                                          |
| Drive UsedGB  FreeGB  TotalGB PctUsed  Status            |
| ----- ------  ------  ------- -------  ------            |
| C     187.34  45.66   233.00  80.4%    WARNING           |
| D     412.89  543.11  956.00  43.2%    OK                |
|                                                          |
+----------------------------------------------------------+
```

---

## 2.2 Script Execution Training

Understanding how scripts are executed in PS Manager is critical for both productivity and safety.

### The Execution Pipeline

When you click **Run** on a code block, the following happens:

1. The script content is captured from the code block.
2. A **confirmation modal** appears showing the full script.
3. On confirmation, the script is sent to the `/api/execute` endpoint.
4. The server spawns a `pwsh` process with these flags:
   - `-NoProfile` -- Skips loading the PowerShell profile for faster startup.
   - `-NonInteractive` -- Prevents the script from prompting for input.
   - `-Command` -- Passes the script as a command string.
5. Output streams back via Server-Sent Events (SSE) in real-time.
6. When the process exits, the exit code and duration are recorded.
7. The execution is logged to the database for history.

### Understanding the Confirmation Modal

The confirmation modal is a deliberate safety barrier. It appears every time you attempt to run a script, whether from the chat or from the library.

```
+----------------------------------------------------------+
|  /!\  CONFIRM EXECUTION                             [X]  |
|----------------------------------------------------------|
|                                                          |
|  // Review script before executing on local machine:     |
|                                                          |
|  +----------------------------------------------------+  |
|  |                                                    |  |
|  |  (Full script content displayed here with          |  |
|  |   syntax-highlighted code and scanline effect)     |  |
|  |                                                    |  |
|  +----------------------------------------------------+  |
|                                                          |
|                            [CANCEL]    [> EXECUTE]       |
+----------------------------------------------------------+
```

Key points about the confirmation modal:

- The script is displayed in full -- scroll to read all of it.
- The amber color scheme signals "caution."
- The warning icon (/!\) draws attention.
- Click **CANCEL** or the **X** button to abort without running.
- Click **EXECUTE** to proceed with running the script.

**Always read the full script before clicking EXECUTE.** The AI generates code that runs on your local machine with your user permissions.

### Reading Execution Output

The Output Panel displays two types of output with distinct colors:

**stdout (Standard Output) -- Green text:**
This is the normal output of the script. It contains the results, data, and any informational messages.

**stderr (Standard Error) -- Magenta text:**
This is the error output. It contains error messages, warnings, and verbose/debug output. Not all stderr output indicates a failure -- PowerShell writes warnings and verbose messages to stderr as well.

```
+----------------------------------------------------------+
| OUTPUT PANEL                                             |
|----------------------------------------------------------|
|                                                          |
| [Green text]                                              |
| Name        Status   Description                         |
| ----        ------   -----------                         |
| WinRM       Running  Windows Remote Management           |
|                                                          |
| [Magenta text]                                            |
| WARNING: The service 'RemoteRegistry' is set to          |
| manual start but is currently stopped.                   |
|                                                          |
+----------------------------------------------------------+
```

### Exit Codes and What They Mean

Every script execution produces an exit code when it finishes:

| Exit Code | Meaning                  | Status Display                  |
|-----------|--------------------------|----------------------------------|
| 0         | Success                  | Green: `[EXIT 0] OK -- {ms}`    |
| 1         | General error            | Magenta: `[EXIT 1] FAIL`        |
| 2         | Misuse of command        | Magenta: `[EXIT 2] FAIL`        |
| null      | Process killed/timed out | Magenta: `[EXIT null] FAIL`     |

When a script succeeds (exit code 0):
- The status bar shows a green checkmark and execution time.
- A brief green "success burst" animation plays.
- The border flashes green.

When a script fails (non-zero exit code):
- The status bar shows a magenta X icon.
- A brief "error shake" animation plays.
- stderr output is displayed in magenta.

### Using the Kill Button

If a script is running for too long, you can stop it:

```
+----------------------------------------------------------+
| [*] [*] [*]   pwsh -- execution            [Stop] [X]   |
|----------------------------------------------------------|
| [spinner] EXECUTING...                                   |
|----------------------------------------------------------|
|                                                          |
| Processing file 1247 of 50000...                         |
| Processing file 1248 of 50000...                         |
| Processing file 1249 of 50000...                         |
| [blinking cursor]                                        |
|                                                          |
+----------------------------------------------------------+
```

Click the **Stop** button (square icon, magenta) to terminate the running process immediately. The process is aborted and the Output Panel will show the partial output received before termination.

**Note:** Scripts have a built-in timeout of 60 seconds. If a script exceeds this limit, it will be automatically terminated by the system.

### Example 3: Running a Simple Script End-to-End

**Goal:** Check the current PowerShell version and available modules.

**Step 1:** Type in chat:

```
Write a script that shows the PowerShell version table and
lists the top 10 most recently updated modules installed.
```

**Step 2:** AI generates the script. Click **Run**.

**Step 3:** Review in confirmation modal. You should see something like:

```powershell
# PowerShell version info
$PSVersionTable

Write-Output "`n--- Top 10 Most Recently Updated Modules ---`n"

Get-Module -ListAvailable |
    Sort-Object -Property Version -Descending |
    Select-Object -First 10 Name, Version, ModuleType |
    Format-Table -AutoSize
```

**Step 4:** Click **EXECUTE**.

**Step 5:** Watch the output stream in the Output Panel:

```
+----------------------------------------------------------+
| [checkmark] [EXIT 0] OK -- 1823ms                       |
|----------------------------------------------------------|
|                                                          |
| Name                           Value                     |
| ----                           -----                     |
| PSVersion                      7.4.1                     |
| PSEdition                      Core                      |
| GitCommitId                    7.4.1                     |
| OS                             Darwin 23.2.0             |
| Platform                       Unix                      |
| PSCompatibleVersions           {1.0, 2.0, 3.0...}       |
| PSRemotingProtocolVersion      2.3                       |
| SerializationVersion           1.1.0.1                   |
| WSManStackVersion              3.0                       |
|                                                          |
| --- Top 10 Most Recently Updated Modules ---             |
|                                                          |
| Name              Version  ModuleType                    |
| ----              -------  ----------                    |
| PSReadLine        2.3.4    Script                        |
| PowerShellGet     2.2.5    Script                        |
| PackageManagement 1.4.8.1  Script                        |
| ThreadJob         2.0.3    Script                        |
| ...                                                      |
|                                                          |
+----------------------------------------------------------+
```

**Step 6:** Close the Output Panel by clicking the **X** button.

---

## 2.3 Script Library Training

The Script Library is where you store scripts for reuse. It provides search, organization, and quick-run capabilities.

### Accessing the Library

Click **LIBRARY** in the sidebar navigation to switch to the Library view:

```
+---------------------------------------------------------------------+
| +--------+ +---------------------------------------------------+    |
| |        | | // SCRIPT_LIBRARY                                  |    |
| | NEW    | | +-----------------------------------------------+ |    |
| | CHAT   | | | [search icon] grep -r ...                     | |    |
| |        | | +-----------------------------------------------+ |    |
| |   CHAT | |                                                   |    |
| | > LIB  | | +-----------------------------------------------+ |    |
| |   CFG  | | | List Running Services              [Run] [Del]| |    |
| |        | | | Lists all running services on...              | |    |
| |        | | | [networking] [services]                        | |    |
| |        | | +-----------------------------------------------+ |    |
| |        | |                                                   |    |
| |        | | +-----------------------------------------------+ |    |
| |        | | | Disk Space Report                   [Run] [Del]| |    |
| |        | | | Checks disk space on all local...             | |    |
| |        | | | [monitoring] [disk]                            | |    |
| |        | | +-----------------------------------------------+ |    |
| |        | |                                                   |    |
| |        | | +-----------------------------------------------+ |    |
| |        | | | Create AD User                      [Run] [Del]| |    |
| |        | | | Creates a new Active Directory...             | |    |
| |        | | | [active-directory] [users]                     | |    |
| |        | | +-----------------------------------------------+ |    |
| +--------+ +---------------------------------------------------+    |
+---------------------------------------------------------------------+
```

### Saving Scripts from Chat

There are two ways to save a script from a chat conversation:

**Method 1: Click the Save button on a code block**

Every PowerShell code block in an AI response has a **Save** button (disk icon, turns cyan on hover). Click it, type a name in the dialog that appears, and click OK.

**Method 2: Use the quick-action buttons**

After clicking Save, the script is immediately stored in the library with:
- The name you provided
- The script content
- A link to the originating conversation
- Creation and modification timestamps

### Example 4: Saving and Organizing a Script

**Step 1:** In chat, ask: `Write a script that finds duplicate files by hash in a given directory`

**Step 2:** When the AI responds with the script, click the **Save** button.

**Step 3:** Enter the name: `Find Duplicate Files`

**Step 4:** Navigate to the Library (click **LIBRARY** in the sidebar).

**Step 5:** You should see your new script card:

```
+-----------------------------------------------+
| Find Duplicate Files                [Run] [Del]|
|                                                 |
| (No description -- add one via the API)         |
|                                                 |
+-----------------------------------------------+
```

### Searching Your Library

The search bar at the top of the Library panel supports free-text search across:

- Script names
- Script content (the actual code)
- Script descriptions

```
+-----------------------------------------------+
| [search icon] duplicate                        |
+-----------------------------------------------+
|                                                 |
| +---------------------------------------------+ |
| | Find Duplicate Files            [Run] [Del] | |
| +---------------------------------------------+ |
|                                                 |
```

The search is case-insensitive and updates results as you type. If no matches are found:

```
+-----------------------------------------------+
| [search icon] kubernetes                       |
+-----------------------------------------------+
|                                                 |
| > No matches found.                            |
|                                                 |
+-----------------------------------------------+
```

If the library is empty:

```
+-----------------------------------------------+
| [search icon]                                  |
+-----------------------------------------------+
|                                                 |
| > No scripts in library. Generate one in chat. |
|                                                 |
+-----------------------------------------------+
```

### Running Scripts from the Library

Each script card in the library has a **Run** button (play icon). Click it to:

1. The script content is loaded.
2. The confirmation modal appears with the full script.
3. Review and click **EXECUTE** to run.
4. The Output Panel appears with the results.

This works identically to running scripts from the chat -- the same confirmation flow applies.

### Deleting Scripts

Hover over a script card to reveal the **Delete** button (trash icon, turns magenta on hover). Click it to permanently remove the script from your library. This action cannot be undone.

### Example 5: Building a Personal Script Collection

Here is a workflow for building a useful script collection:

**Step 1:** Start a new chat. Ask: `Write a script that gets the 5 most CPU-intensive processes`

**Step 2:** Save the generated script as "Top CPU Processes"

**Step 3:** Start another chat. Ask: `Write a script that checks if specific ports are open on a remote server`

**Step 4:** Save as "Port Scanner"

**Step 5:** Ask: `Write a script that exports Windows event log errors from the last 24 hours to CSV`

**Step 6:** Save as "Event Log Export"

**Step 7:** Navigate to the Library. You now have a growing collection:

```
+---------------------------------------------------+
| // SCRIPT_LIBRARY                                  |
| +-----------------------------------------------+ |
| | [search icon] grep -r ...                     | |
| +-----------------------------------------------+ |
|                                                    |
| +-----------------------------------------------+ |
| | Top CPU Processes                  [Run] [Del] | |
| +-----------------------------------------------+ |
|                                                    |
| +-----------------------------------------------+ |
| | Port Scanner                       [Run] [Del] | |
| +-----------------------------------------------+ |
|                                                    |
| +-----------------------------------------------+ |
| | Event Log Export                   [Run] [Del] | |
| +-----------------------------------------------+ |
|                                                    |
| +-----------------------------------------------+ |
| | Disk Space Report                  [Run] [Del] | |
| +-----------------------------------------------+ |
|                                                    |
| +-----------------------------------------------+ |
| | Find Duplicate Files               [Run] [Del] | |
| +-----------------------------------------------+ |
|                                                    |
| +-----------------------------------------------+ |
| | List Running Services              [Run] [Del] | |
| +-----------------------------------------------+ |
+---------------------------------------------------+
```

Over time, you will build a comprehensive personal toolkit of PowerShell scripts, all generated and refined through AI conversations.

---

# Part 3: Advanced Usage

---

## 3.1 Prompt Engineering for Complex Scripts

For complex tasks, structured prompts produce dramatically better results. Use the following framework:

### The CONTEXT-TASK-CONSTRAINTS Framework

```
CONTEXT: [Background information about your environment]
TASK: [What the script should accomplish]
CONSTRAINTS: [Requirements, limitations, formatting needs]
```

### Example 6: Complex Script Generation

**Prompt:**
```
CONTEXT: I manage 50 Windows servers in an Active Directory
domain. We run IIS on 30 of them and SQL Server on 20.

TASK: Write a PowerShell script that:
1. Reads a list of server names from a CSV file (column: ServerName)
2. For each server, remotely checks:
   - Whether the server is reachable (Test-Connection)
   - CPU usage percentage
   - Memory usage percentage
   - Disk space on C: drive
   - Whether IIS is running (if applicable)
   - Whether SQL Server service is running (if applicable)
3. Compiles all results into a single HTML report with color
   coding (green/yellow/red thresholds)
4. Emails the report to admin@company.com

CONSTRAINTS:
- Must use PowerShell remoting (Invoke-Command)
- Must handle unreachable servers gracefully
- Must complete within 10 minutes for all 50 servers
- Use parallel execution where possible
- Include a -WhatIf parameter for testing
```

This structured prompt gives the AI everything it needs to generate a comprehensive, production-ready script.

### Example 7: Iterative Refinement

Complex scripts often require multiple rounds of refinement. Use the conversation history to iterate:

**Round 1:**
```
Write a PowerShell script that monitors a log file in
real-time and sends a Slack webhook notification when it
detects any line containing "ERROR" or "CRITICAL".
```

**Round 2 (after reviewing the response):**
```
Good start. Now add these improvements:
- Deduplicate alerts -- do not send the same error more
  than once per 5 minutes
- Include the 3 lines before and after the error line
  for context
- Add a -Verbose flag that shows all lines being processed
- Rate limit to maximum 10 alerts per hour
```

**Round 3 (after testing):**
```
The script works but it misses errors that span multiple
lines. Can you modify the pattern matching to capture
multi-line error blocks that start with "ERROR:" and end
with a blank line?
```

Each round refines the script. The AI has full context from previous messages, so it can build on its earlier work.

---

## 3.2 Multi-Step Script Development

For scripts that involve multiple stages, break the development into phases:

### Example 8: Building a Server Provisioning Script

**Phase 1 -- Core Logic:**
```
Write the core function for a Windows server provisioning
script. Phase 1 should handle:
- Setting the computer name
- Joining a domain
- Setting a static IP address
Do not add error handling yet -- we will add that in phase 2.
```

**Phase 2 -- Error Handling:**
```
Now wrap each operation in the script from phase 1 with
try/catch blocks. Log all errors to a provisioning.log file.
If domain join fails, the script should still continue with
remaining steps and report the failure at the end.
```

**Phase 3 -- Parameterization:**
```
Add a param() block to the script with the following
parameters:
- ComputerName (mandatory, string)
- DomainName (mandatory, string)
- IPAddress (mandatory, IPAddress type)
- SubnetMask (default: 255.255.255.0)
- Gateway (mandatory, IPAddress type)
- DNSServers (mandatory, string array)
- OUPath (optional, string)
Add parameter validation and help comments.
```

**Phase 4 -- Testing:**
```
Add a -WhatIf parameter that simulates all operations
without making changes. When -WhatIf is active, each step
should output "WHATIF: Would set computer name to ..."
instead of actually performing the action.
```

This phased approach produces cleaner, more maintainable scripts than asking for everything at once.

---

## 3.3 Debugging with AI Assistance

PS Manager excels at helping you debug scripts. The AI can analyze error messages, identify root causes, and suggest fixes.

### Example 9: Debugging a Failing Script

**Step 1:** Run a script and observe the error in the Output Panel:

```
+----------------------------------------------------------+
| [X] [EXIT 1] FAIL                                       |
|----------------------------------------------------------|
|                                                          |
| [magenta text]                                            |
| InvalidOperation:                                        |
| The property 'LastLogon' cannot be found on this         |
| object. Verify that the property exists and can be       |
| set.                                                     |
| At line:3 char:5                                         |
| +     $_.LastLogon -lt (Get-Date).AddDays(-90)           |
| +     ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~          |
|                                                          |
+----------------------------------------------------------+
```

**Step 2:** Copy the error message and go back to chat:

```
My script is failing with this error:

InvalidOperation: The property 'LastLogon' cannot be found
on this object. Verify that the property exists and can be set.
At line:3 char:5
+     $_.LastLogon -lt (Get-Date).AddDays(-90)

Here is the full script:
```powershell
$users = Get-ADUser -Filter *
$users | Where-Object {
    $_.LastLogon -lt (Get-Date).AddDays(-90)
}
`` `

Why is this happening and how do I fix it?
```

**Step 3:** The AI will explain that `LastLogon` is not loaded by default with `Get-ADUser` and provide a corrected script that includes `-Property LastLogon` in the `Get-ADUser` call.

### Debugging Tips

1. **Always include the full error message** -- Do not paraphrase. Copy-paste the exact error.
2. **Include the full script** -- Context matters. The AI needs to see all the code.
3. **Describe what you expected** -- "I expected it to return 5 users but it returned 0."
4. **Mention your environment** -- PowerShell version, OS, and any relevant module versions.

---

## 3.4 Optimizing Slow Scripts

The AI can analyze scripts for performance bottlenecks and suggest optimizations.

### Example 10: Optimizing a File Search Script

**Prompt:**
```
This script takes 20 minutes to search 100,000 files.
How can I make it faster?

```powershell
$results = @()
Get-ChildItem -Path C:\Data -Recurse -File | ForEach-Object {
    if ($_.Extension -eq '.log') {
        $content = Get-Content $_.FullName
        foreach ($line in $content) {
            if ($line -match 'ERROR') {
                $results += [PSCustomObject]@{
                    File = $_.FullName
                    Line = $line
                    Date = $_.LastWriteTime
                }
            }
        }
    }
}
$results | Export-Csv errors.csv -NoTypeInformation
`` `
```

The AI will typically identify several performance issues:
- Using `+=` on arrays (creates a new array each time)
- Reading entire file content when `Select-String` is faster
- Not filtering by extension in `Get-ChildItem` directly
- No parallel processing

And provide an optimized version using `ArrayList`, `-Filter *.log`, `Select-String`, and potentially `ForEach-Object -Parallel`.

---

## 3.5 Working with PowerShell Modules

You can ask the AI to generate scripts that use specific modules:

### Example 11: Using the ImportExcel Module

```
Write a script using the ImportExcel module that:
1. Reads data from a CSV file
2. Creates an Excel workbook with a formatted table
3. Adds conditional formatting (red for values over 90%)
4. Creates a chart on a second worksheet
5. Saves to a .xlsx file

Assume ImportExcel is already installed.
```

### Example 12: Module Installation and Verification

```
Write a script that:
1. Checks if the following modules are installed:
   - Az.Accounts
   - Az.Compute
   - Az.Network
   - ImportExcel
2. Installs any missing modules from PSGallery
3. Imports all modules
4. Verifies each module loaded successfully
5. Reports the installed version of each

Include a -Force parameter to reinstall even if present.
```

---

## 3.6 Best Practices for Script Management

### Naming Conventions

Use clear, action-based names for your saved scripts:

| Good Names                        | Bad Names           |
|-----------------------------------|---------------------|
| Get-StaleADUsers                  | script1             |
| Export-EventLogErrors             | my_script           |
| Test-ServerConnectivity           | final_v2_FIXED      |
| New-ADUserFromCSV                 | untitled            |
| Set-NetworkDNSConfiguration       | stuff               |

### When to Save a Script

Save a script to the library when:
- It does something you will need to do again
- It took multiple iterations to get right
- It contains non-obvious logic that was hard to figure out
- It is a utility you want quick access to

### Conversation as Documentation

Remember that conversations are saved automatically. If you spent three rounds refining a script, that conversation serves as documentation for *why* the script looks the way it does. You can always go back to the conversation to understand the reasoning.

---

# Part 4: Tips and Tricks

---

## 4.1 Keyboard Shortcuts

PS Manager supports the following keyboard interactions:

### Chat Input Shortcuts

| Shortcut              | Action                                        |
|-----------------------|-----------------------------------------------|
| `Enter`               | Send the current message                      |
| `Shift + Enter`       | Insert a new line (multi-line input)          |

### General Browser Shortcuts (Useful in PS Manager)

| Shortcut              | Action                                        |
|-----------------------|-----------------------------------------------|
| `Ctrl/Cmd + R`        | Reload the application                        |
| `Ctrl/Cmd + Shift + I`| Open browser developer tools                 |
| `Ctrl/Cmd + L`        | Focus the browser address bar                 |
| `Ctrl/Cmd + W`        | Close the current tab                         |
| `Ctrl/Cmd + T`        | Open a new browser tab                        |
| `Ctrl/Cmd + F`        | Browser find (search in visible page)         |
| `Ctrl/Cmd + A`        | Select all text in focused input              |
| `Ctrl/Cmd + C`        | Copy selected text                            |
| `Ctrl/Cmd + V`        | Paste text into input                         |
| `Ctrl/Cmd + Z`        | Undo in text input                            |
| `Ctrl/Cmd + Shift + Z`| Redo in text input                            |
| `Ctrl/Cmd + +`        | Zoom in (increase UI size)                    |
| `Ctrl/Cmd + -`        | Zoom out (decrease UI size)                   |
| `Ctrl/Cmd + 0`        | Reset zoom to 100%                            |
| `F11`                 | Toggle fullscreen mode                        |
| `Escape`              | Close the confirmation modal (when open)      |
| `Tab`                 | Move focus to the next interactive element    |
| `Shift + Tab`         | Move focus to the previous element            |

### Text Input Tricks

| Shortcut              | Action                                        |
|-----------------------|-----------------------------------------------|
| `Ctrl/Cmd + Backspace`| Delete the previous word                      |
| `Home`                | Move cursor to start of line                  |
| `End`                 | Move cursor to end of line                    |

---

## 4.2 Power User Workflows

### Workflow 1: Rapid Script Prototyping

1. Click **NEW_CHAT**.
2. Describe your goal broadly: "Write a script for log analysis."
3. Test the initial version by clicking **Run**.
4. Reply with refinements: "Add error handling" or "Make it accept a file path parameter."
5. Test again after each refinement.
6. When satisfied, **Save** the final version to the library.

### Workflow 2: Learning PowerShell Through the AI

1. Start a chat: "Explain the pipeline concept in PowerShell with 5 progressively complex examples."
2. After reading the explanation, ask: "Now write a real-world script that uses all of these pipeline concepts together."
3. Run the script to see the results.
4. Ask follow-up questions: "What would happen if I used ForEach-Object instead of Where-Object in step 3?"

### Workflow 3: Script Audit and Improvement

1. Paste an existing script into the chat.
2. Ask: "Review this script for security issues, performance problems, and best practice violations. Provide a fixed version."
3. Compare the original and improved versions.
4. Save the improved version to replace the original in your library.

### Workflow 4: Batch Script Generation

1. Start a chat: "I need a set of 5 scripts for basic Windows server monitoring."
2. The AI will generate multiple scripts in one response, each in its own code block.
3. Save each script individually with descriptive names.
4. You now have a complete monitoring toolkit.

---

## 4.3 Common Pitfalls and How to Avoid Them

### Pitfall 1: Running Scripts Without Reading Them

**Problem:** Clicking Run without reviewing the generated code.
**Solution:** Always read the confirmation modal. The AI is helpful but not infallible. Scripts run with your user permissions.

### Pitfall 2: Overly Vague Prompts

**Problem:** Asking "Write a script for files" gives generic results.
**Solution:** Be specific. Include the target path, desired output format, error handling requirements, and any constraints.

### Pitfall 3: Ignoring Error Output

**Problem:** Seeing magenta text in the Output Panel and assuming the script "just did not work."
**Solution:** Read the error message carefully. It tells you exactly what went wrong and often on which line. Copy the error and ask the AI to debug it.

### Pitfall 4: Not Using Conversation History

**Problem:** Starting a new chat for each iteration of the same script.
**Solution:** Continue in the same conversation. The AI builds on context from previous messages, producing increasingly refined results.

### Pitfall 5: Long-Running Scripts Without Timeout Awareness

**Problem:** Running a script that processes thousands of items without realizing the 60-second timeout.
**Solution:** For long operations, ask the AI to add progress indicators and batch processing. Be ready to use the Kill button if needed.

### Pitfall 6: Trusting AI Output Blindly

**Problem:** Assuming every AI-generated script is correct.
**Solution:** Test scripts on non-critical data first. Ask the AI to add `-WhatIf` support for destructive operations (delete, modify, overwrite).

### Pitfall 7: Losing Unsaved Scripts

**Problem:** Generating a useful script but forgetting to save it before starting a new chat.
**Solution:** Save scripts to the library as soon as you know they are useful. You can always find the conversation again in the RECENT list, but saving is faster.

---

## 4.4 Performance Tips

### Browser Performance

1. **Close unused browser tabs** -- PS Manager's Matrix rain animation uses canvas rendering. More tabs mean less available GPU.
2. **Disable animations if needed** -- Enable "Reduce motion" in your OS accessibility settings to turn off all visual effects without affecting functionality.
3. **Use a modern browser** -- Chrome, Edge, or Firefox provide the best performance for the canvas-based effects.

### AI Response Speed

1. **Shorter prompts do not always mean faster responses** -- The AI processes the entire conversation history. Response time scales with total conversation length, not just the latest message.
2. **Start new chats for new topics** -- Long conversations with 20+ messages accumulate context that slows responses. Start fresh for unrelated tasks.
3. **Avoid asking for overly long scripts** -- If you need a 500-line script, break it into modules and generate each one separately.

### Script Execution Speed

1. **Use `-NoProfile`** -- PS Manager already does this automatically, ensuring fast PowerShell startup.
2. **Avoid loading unnecessary modules** -- Each `Import-Module` call adds startup time.
3. **Be mindful of the 60-second timeout** -- Design scripts to complete within this window, or ask the AI to add chunking/pagination.

---

## 4.5 Security Best Practices

### For API Key Management

1. **Never share your API key.** The `.env.local` file should remain local to your machine.
2. **Do not commit `.env.local` to version control.** The `.gitignore` is configured to exclude it, but verify.
3. **Rotate your API key periodically.** Generate a new key in the Anthropic console and update `.env.local`.
4. **Monitor your API usage.** Check the Anthropic dashboard for unexpected activity.

### For Script Execution

1. **Always read scripts before running them.** The confirmation modal exists for this purpose.
2. **Test destructive scripts with `-WhatIf` first.** Ask the AI to include this parameter.
3. **Never run scripts that modify system files** without understanding every line.
4. **Be cautious with scripts that access the network.** Ensure outbound connections are intended and going to trusted destinations.
5. **Do not run scripts that download and execute remote code** unless you fully trust the source.

### For Data Security

1. **The SQLite database stores all conversations and scripts locally** at `data/psmanager.db` in the project directory. This includes:
   - All your prompts (which might contain sensitive system information)
   - All AI responses
   - All saved scripts
   - All execution logs (including output)
2. **Back up the database file** if the data is valuable to you.
3. **Be careful about sharing your screen** while using PS Manager, as conversations might contain sensitive information.

---

# Part 5: Troubleshooting

---

## 5.1 Chat Not Responding

### Symptom
You type a message and click Send, but nothing happens -- no response from the AI, no blinking cursor.

### Possible Causes and Solutions

**Cause 1: Invalid or missing API key**

Check your `.env.local` file:
```bash
cat .env.local
# Should show: ANTHROPIC_API_KEY=sk-ant-...
```

If the key is missing or shows `your-key-here`, add your actual Anthropic API key.

**Cause 2: API key has no credits**

Visit https://console.anthropic.com to verify your account has available credits. The Claude API requires a funded account.

**Cause 3: Server is not running**

Check the terminal where you started `npm run dev`. If you see errors or the process has stopped, restart it:
```bash
npm run dev
```

**Cause 4: Network connectivity**

The AI chat requires an internet connection to reach the Anthropic API. Verify your connection:
```bash
curl -s https://api.anthropic.com/v1/messages -I
# Should return HTTP/2 401 (unauthorized but reachable)
```

**Cause 5: Browser console errors**

Open your browser's developer tools (Ctrl/Cmd + Shift + I), go to the Console tab, and look for red error messages. Common errors:
- `Failed to fetch` -- Network issue or server not running.
- `500 Internal Server Error` -- Server-side problem, usually the API key.

### Recovery Steps

1. Check the terminal for server errors.
2. Verify the `.env.local` file has a valid API key.
3. Restart the dev server: press Ctrl+C in the terminal, then run `npm run dev` again.
4. Hard refresh the browser: Ctrl/Cmd + Shift + R.
5. Try a new browser tab.

---

## 5.2 Script Will Not Run

### Symptom
You click Run, the confirmation modal appears, you click EXECUTE, but the Output Panel shows an error immediately.

### Possible Causes and Solutions

**Cause 1: PowerShell is not installed**

The Output Panel may show:
```
Error: spawn pwsh ENOENT
```

This means `pwsh` (PowerShell 7+) is not installed or not in your system PATH. See [Section 5.3](#53-cannot-find-pwsh) for installation instructions.

**Cause 2: Script syntax error**

The Output Panel shows a PowerShell error like:
```
ParserError: Missing closing '}' in statement block
```

Go back to chat and ask the AI: "This script has a syntax error: [paste the error]. Can you fix it?"

**Cause 3: Permission denied**

The Output Panel shows:
```
Access to the path 'C:\Windows\System32\...' is denied.
```

The script is trying to access a location that requires administrator privileges. Either:
- Run PS Manager from an elevated terminal (not recommended for general use)
- Modify the script to target a different path
- Ask the AI to add permission checks to the script

**Cause 4: Module not installed**

The Output Panel shows:
```
The term 'Get-ADUser' is not recognized as a cmdlet
```

The script uses a PowerShell module that is not installed. Ask the AI: "How do I install the Active Directory module for PowerShell?"

**Cause 5: Script timeout (60 seconds)**

Long-running scripts will be terminated after 60 seconds. If you see output that suddenly stops, this is likely the cause. Ask the AI to optimize the script or break it into smaller chunks.

---

## 5.3 Cannot Find pwsh

PS Manager uses `pwsh` (PowerShell 7+, also called PowerShell Core) to execute scripts. This is different from `powershell.exe` (Windows PowerShell 5.1) which comes pre-installed on Windows.

### Installing PowerShell 7 on Windows

**Option 1: MSI Installer (Recommended)**

1. Visit https://github.com/PowerShell/PowerShell/releases
2. Download the latest `.msi` file for your architecture (x64 for most systems).
3. Run the installer.
4. Check "Add to PATH" during installation.

**Option 2: Winget (Windows Package Manager)**
```cmd
winget install Microsoft.PowerShell
```

**Option 3: Microsoft Store**

Search for "PowerShell" in the Microsoft Store and install it.

### Installing PowerShell 7 on macOS

**Using Homebrew:**
```bash
brew install powershell/tap/powershell
```

**Verify installation:**
```bash
pwsh --version
# Should output: PowerShell 7.x.x
```

### Installing PowerShell 7 on Linux

**Ubuntu/Debian:**
```bash
# Download the Microsoft repository GPG keys
wget -q "https://packages.microsoft.com/config/ubuntu/$(lsb_release -rs)/packages-microsoft-prod.deb"

# Register the Microsoft repository GPG keys
sudo dpkg -i packages-microsoft-prod.deb

# Install PowerShell
sudo apt-get update
sudo apt-get install -y powershell
```

**RHEL/CentOS:**
```bash
# Register the Microsoft RedHat repository
curl https://packages.microsoft.com/config/rhel/7/prod.repo | sudo tee /etc/yum.repos.d/microsoft.repo

# Install PowerShell
sudo yum install -y powershell
```

### Verify PATH Configuration

After installation, verify that `pwsh` is accessible from any terminal:

```bash
which pwsh    # macOS/Linux
where pwsh    # Windows (cmd)
```

If the command is not found, you may need to add PowerShell to your system PATH manually or restart your terminal.

---

## 5.4 Connection Errors

### "Failed to fetch" in Browser Console

This typically means the Next.js development server is not running or has crashed.

**Solution:**
1. Check the terminal where you ran `npm run dev`.
2. If it shows errors, press Ctrl+C and restart: `npm run dev`.
3. Wait until you see "Ready in X.Xs" before refreshing the browser.

### "ANTHROPIC_API_KEY not set" (500 Error)

The server cannot find your API key.

**Solution:**
1. Verify `.env.local` exists in the project root (the `psmanager/` directory).
2. Verify the file contains `ANTHROPIC_API_KEY=sk-ant-...` (your actual key).
3. Restart the development server -- environment variables are only read at startup.

### "429 Too Many Requests"

You are hitting the Anthropic API rate limit.

**Solution:**
1. Wait a few minutes before sending another message.
2. Check the Anthropic console for your current rate limits.
3. Consider upgrading your API tier for higher limits.

### "ECONNREFUSED" or "ECONNRESET"

Network connectivity issue between your machine and the Anthropic API.

**Solution:**
1. Check your internet connection.
2. Verify no firewall is blocking outbound HTTPS connections.
3. If behind a corporate proxy, configure your system proxy settings.

---

## 5.5 Performance Issues

### Slow AI Responses

**Cause:** Long conversation history.
**Solution:** Start a new chat when switching topics. Each message in the conversation is sent to the API as context, increasing processing time.

**Cause:** Complex prompts requiring extensive code generation.
**Solution:** Break complex requests into smaller steps.

### Sluggish UI / Choppy Animations

**Cause:** Matrix rain animation consuming too much GPU.
**Solution:** Enable "Reduce motion" in your OS settings to disable all animations. The application remains fully functional.

On macOS: System Settings > Accessibility > Display > Reduce motion
On Windows: Settings > Accessibility > Visual effects > Animation effects (off)

**Cause:** Very long conversation with many code blocks.
**Solution:** Start a new chat. Long conversations with many rendered code blocks can slow down the browser.

### High Memory Usage

**Cause:** Multiple long conversations loaded in memory.
**Solution:** Refresh the browser (Ctrl/Cmd + R) to clear in-memory state. Your conversations are saved in the database and will not be lost.

### Database Growth

The SQLite database at `data/psmanager.db` grows over time as you accumulate conversations, scripts, and execution logs.

**Solution:** Delete old conversations you no longer need by clicking the trash icon in the sidebar. This removes the conversation and all its messages from the database.

---

# Appendices

---

## Appendix A: Glossary of Terms

| Term                | Definition                                                |
|---------------------|-----------------------------------------------------------|
| **AI Provider**     | The backend AI service (Claude Sonnet 4.5) that generates PowerShell scripts from natural language descriptions. |
| **Code Block**      | A formatted section within an AI response that contains PowerShell code, displayed with syntax coloring and action buttons. |
| **Confirmation Modal** | A safety dialog that appears before any script is executed, showing the full script for review. |
| **Conversation**    | A sequence of messages between you and the AI on a specific topic. Conversations are automatically saved to the local database. |
| **Exit Code**       | A number returned by a completed process. 0 means success; any other value indicates an error. |
| **Glitch Effect**   | A cyberpunk visual effect that applies shifting text shadows and position jitter to text elements. |
| **Library**         | The local collection of saved PowerShell scripts, searchable and executable from the Library panel. |
| **Matrix Rain**     | The falling-character background animation inspired by The Matrix, using Japanese katakana and hexadecimal characters. |
| **Monaco Editor**   | The code editor engine used by VS Code, integrated into PS Manager for syntax highlighting. |
| **Neon Pulse**      | A glowing animation effect applied to interactive elements like the Send button. |
| **Output Panel**    | The right-side panel that appears during and after script execution, displaying stdout, stderr, exit code, and duration. |
| **PowerShell (pwsh)** | PowerShell 7+, the cross-platform version of PowerShell that runs on Windows, macOS, and Linux. |
| **Scanline**        | A visual overlay on code blocks that simulates the horizontal scan lines of a CRT monitor. |
| **Script Card**     | A visual card in the Library panel representing a saved script, showing its name, description, and tags. |
| **Server-Sent Events (SSE)** | A technology used by PS Manager to stream AI responses and execution output to the browser in real-time. |
| **Sidebar**         | The left navigation panel containing the NEW_CHAT button, view navigation (CHAT, LIBRARY, CONFIG), and conversation history. |
| **SQLite**          | A lightweight, file-based database engine used to store conversations, scripts, and execution history locally. |
| **stderr**          | Standard error stream. Displayed in magenta in the Output Panel. Contains error messages, warnings, and verbose output. |
| **stdout**          | Standard output stream. Displayed in green in the Output Panel. Contains the normal output of a script. |
| **Streaming**       | The process of receiving AI responses token by token in real-time, rather than waiting for the complete response. |
| **System Prompt**   | Hidden instructions sent to the AI that configure it as a PowerShell expert. Users do not see or modify this. |
| **Tags**            | Labels attached to saved scripts for organization and categorization (e.g., "networking", "monitoring", "active-directory"). |

---

## Appendix B: PowerShell Quick Reference

### Common Cmdlets

| Cmdlet                    | Purpose                                    |
|---------------------------|--------------------------------------------|
| `Get-Help <cmdlet>`       | Display help for a cmdlet                  |
| `Get-Command`             | List all available cmdlets                 |
| `Get-Process`             | List running processes                     |
| `Get-Service`             | List services                              |
| `Get-ChildItem`           | List files and directories (alias: `ls`)   |
| `Get-Content`             | Read file contents (alias: `cat`)          |
| `Set-Content`             | Write to a file                            |
| `Add-Content`             | Append to a file                           |
| `New-Item`                | Create a file or directory                 |
| `Remove-Item`             | Delete a file or directory                 |
| `Copy-Item`               | Copy files or directories                  |
| `Move-Item`               | Move or rename files                       |
| `Test-Path`               | Check if a path exists                     |
| `Select-Object`           | Choose specific properties from objects    |
| `Where-Object`            | Filter objects by condition                |
| `ForEach-Object`          | Iterate over a collection                  |
| `Sort-Object`             | Sort objects by property                   |
| `Group-Object`            | Group objects by property                  |
| `Measure-Object`          | Calculate statistics (count, sum, avg)     |
| `Export-Csv`              | Export objects to CSV                       |
| `Import-Csv`              | Import CSV into objects                    |
| `ConvertTo-Json`          | Convert objects to JSON                    |
| `ConvertFrom-Json`        | Parse JSON into objects                    |
| `Invoke-WebRequest`       | HTTP requests (alias: `curl`)              |
| `Invoke-Command`          | Run commands on remote machines            |
| `Test-Connection`         | Ping a host (alias: `ping`)               |
| `Write-Output`            | Write to stdout                            |
| `Write-Error`             | Write to stderr                            |
| `Write-Warning`           | Write a warning message                    |
| `Write-Verbose`           | Write verbose output (requires `-Verbose`) |

### Pipeline Operators

| Operator | Purpose                              | Example                              |
|----------|--------------------------------------|--------------------------------------|
| `\|`     | Pipe output to next cmdlet           | `Get-Process \| Sort-Object CPU`     |
| `>`      | Redirect output to file (overwrite)  | `Get-Process > procs.txt`            |
| `>>`     | Redirect output to file (append)     | `Get-Process >> procs.txt`           |
| `2>`     | Redirect errors to file              | `Get-Process 2> errors.txt`          |
| `2>&1`   | Redirect errors to output stream     | `Get-Process 2>&1`                   |

### Comparison Operators

| Operator | Meaning              | Example                    |
|----------|----------------------|----------------------------|
| `-eq`    | Equal to             | `$a -eq 5`                 |
| `-ne`    | Not equal to         | `$a -ne 5`                 |
| `-gt`    | Greater than         | `$a -gt 5`                 |
| `-lt`    | Less than            | `$a -lt 5`                 |
| `-ge`    | Greater or equal     | `$a -ge 5`                 |
| `-le`    | Less or equal        | `$a -le 5`                 |
| `-like`  | Wildcard match       | `$a -like "*.txt"`         |
| `-match` | Regex match          | `$a -match "^Error"`       |
| `-in`    | Value in collection  | `$a -in @(1,2,3)`         |
| `-contains` | Collection contains | `@(1,2,3) -contains $a` |

### Common Patterns

**Try/Catch Error Handling:**
```powershell
try {
    # Code that might fail
    Get-Content -Path $filePath -ErrorAction Stop
}
catch {
    Write-Error "Failed: $_"
}
finally {
    # Always runs
    Write-Output "Done."
}
```

**Parameter Block:**
```powershell
param(
    [Parameter(Mandatory)]
    [string]$Name,

    [ValidateRange(1,100)]
    [int]$Count = 10,

    [switch]$Verbose
)
```

**ForEach-Object with Pipeline:**
```powershell
1..10 | ForEach-Object {
    "Processing item $_"
}
```

**Custom Object Creation:**
```powershell
[PSCustomObject]@{
    Name    = "Server01"
    Status  = "Online"
    CPU     = 45.2
    Memory  = 78.9
}
```

---

## Appendix C: AI Prompt Templates

Copy and paste these templates into the PS Manager chat input. Replace the bracketed placeholders with your specific details.

### Template 1: Generate a New Script

```
Write a PowerShell script that [specific action].

Requirements:
- [Requirement 1]
- [Requirement 2]
- [Requirement 3]

Input: [describe input data/format]
Output: [describe expected output format]
Error handling: [specify error handling needs]
```

### Template 2: Explain an Existing Script

```
Explain this PowerShell script in detail. For each section,
describe what it does and why. Highlight any best practices
or potential issues:

```powershell
[paste your script here]
`` `
```

### Template 3: Debug a Script Error

```
This script produces an error. Please diagnose the issue and
provide a corrected version.

Script:
```powershell
[paste your script here]
`` `

Error message:
[paste the exact error message here]

Expected behavior: [describe what should happen]
Actual behavior: [describe what actually happens]
```

### Template 4: Optimize for Performance

```
Optimize this PowerShell script for performance. It currently
takes [time] to process [dataset size]. Suggest specific
improvements and provide the optimized version:

```powershell
[paste your script here]
`` `

Environment: PowerShell [version], [OS]
Dataset: [describe the data being processed]
```

### Template 5: Add Error Handling

```
Add comprehensive error handling to this script. Include:
- Try/catch blocks around operations that might fail
- Meaningful error messages
- Logging to a file
- A summary of successes and failures at the end

```powershell
[paste your script here]
`` `
```

### Template 6: Add Parameters

```
Convert this script to accept parameters instead of
hardcoded values. Add:
- A param() block with appropriate types and validation
- Help comments for Get-Help compatibility
- Default values where sensible
- A -WhatIf switch for destructive operations

```powershell
[paste your script here]
`` `
```

### Template 7: Convert to a Function

```
Convert this script into a reusable PowerShell function.
Follow these conventions:
- Use an approved verb-noun name
- Add comment-based help (synopsis, description, examples)
- Add pipeline input support if appropriate
- Add -Verbose and -ErrorAction support

```powershell
[paste your script here]
`` `
```

### Template 8: Create a Monitoring Script

```
Write a PowerShell monitoring script that:
- Monitors: [what to monitor]
- Checks every: [interval]
- Alert threshold: [condition]
- Alert method: [email/log/webhook]
- Runs as: [scheduled task/service/manual]

Include logging and a clean exit on Ctrl+C.
```

### Template 9: Data Processing Pipeline

```
Write a PowerShell script that processes data through
this pipeline:
1. Read from: [source - CSV/JSON/API/database]
2. Filter: [filtering criteria]
3. Transform: [transformations needed]
4. Validate: [validation rules]
5. Output to: [destination - CSV/JSON/HTML/email]

Include progress indicators for large datasets.
```

### Template 10: System Health Check

```
Write a comprehensive system health check script that
examines:
- [Component 1, e.g., CPU usage]
- [Component 2, e.g., memory usage]
- [Component 3, e.g., disk space]
- [Component 4, e.g., network connectivity]
- [Component 5, e.g., critical services]

Output an HTML report with:
- Green/yellow/red status indicators
- Timestamp
- Recommendations for any issues found
```

---

## Appendix D: Frequently Asked Questions

### General

**Q1: What AI model does PS Manager use?**

PS Manager uses Claude Sonnet 4.5 (model ID: `claude-sonnet-4-5-20250929`) from Anthropic. It is accessed through the Anthropic API using your personal API key.

**Q2: Is my data sent to the cloud?**

Your prompts and conversation history are sent to the Anthropic API for processing. The AI responses are streamed back and stored locally in your SQLite database. Anthropic's data retention policies apply to the API calls.

**Q3: Can I use PS Manager offline?**

No. PS Manager requires an internet connection for the AI chat functionality, as it calls the Anthropic API. However, script execution is entirely local and works offline. Scripts saved in your library are stored locally and can be viewed and run without internet.

**Q4: Does PS Manager work on macOS and Linux?**

Yes. PS Manager itself runs on any platform that supports Node.js 18+. Script execution requires PowerShell 7 (`pwsh`), which is available on Windows, macOS, and Linux.

**Q5: How much does it cost to use PS Manager?**

PS Manager itself is free. The only cost is the Anthropic API usage for AI chat. Typical costs are a few cents per conversation. Check https://www.anthropic.com/pricing for current API pricing.

### Chat and AI

**Q6: Why does the AI sometimes generate incorrect scripts?**

AI models are probabilistic and may produce scripts with logical errors, especially for niche or highly specific scenarios. Always test scripts before relying on them. Use the conversation to iterate and fix issues.

**Q7: Can I change the AI model or provider?**

PS Manager is architecturally designed to support multiple providers. The current version ships with Claude support only. The provider system (defined in `src/lib/ai/provider.ts`) can be extended to add OpenAI, local models, or other providers.

**Q8: How long is the conversation context?**

The entire conversation history is sent with each new message. Claude Sonnet 4.5 supports large context windows, but very long conversations (50+ messages) may become slower. Start a new chat when switching topics.

**Q9: Can the AI access my files or system?**

No. The AI only sees the text you send it. It cannot access your filesystem, network, or any system resources. It generates code based on your description, and you decide whether to run that code.

**Q10: Why do some code blocks not have Run and Save buttons?**

The Run and Save buttons only appear on code blocks tagged as `powershell`. If the AI generates code in another language (like `bash`, `python`, or `json`), only the Copy button will appear.

### Script Execution

**Q11: What permissions do scripts run with?**

Scripts run with the same permissions as the Node.js process (i.e., your user account). They do not have elevated/administrator privileges unless you started the development server from an elevated terminal.

**Q12: Can I run scripts that require administrator access?**

Not directly. PS Manager runs `pwsh` without elevation. For scripts requiring admin rights, save the script to your library, copy it, and run it manually in an elevated PowerShell terminal.

**Q13: What is the script timeout?**

Scripts are automatically terminated after 60 seconds. This is a safety measure to prevent runaway scripts. For longer operations, consider breaking the task into smaller chunks.

**Q14: Can I pass parameters to scripts?**

The current version does not have a GUI for parameter input. Scripts with `param()` blocks will use their default values. To pass parameters, modify the script directly in chat before running it.

**Q15: Where are execution logs stored?**

Execution logs (script content, stdout, stderr, exit code, duration, timestamp) are stored in the `executions` table of the SQLite database at `data/psmanager.db`.

### Script Library

**Q16: Where are my scripts stored?**

Scripts are stored in the `scripts` table of the local SQLite database at `data/psmanager.db`. They are not stored as `.ps1` files on disk.

**Q17: Can I import existing .ps1 files?**

The current version does not have a file import feature. You can paste script content into the chat and save it to the library from there. File import is planned for a future release.

**Q18: Can I export scripts as .ps1 files?**

The current version does not have a direct export feature. You can use the Copy button on any code block to copy the script content to your clipboard, then paste it into a `.ps1` file.

**Q19: How do I add tags to scripts?**

Tags can be included when saving scripts via the API. The current Save dialog in the UI captures only the script name. Tag management through the UI is planned for a future release.

**Q20: Can I share scripts with others?**

The current version is designed for personal use. Scripts are stored locally. To share, copy the script content and send it via your preferred communication channel. Team sharing features are planned for future versions.

---

## Quick Start Cheat Sheet

For quick reference, here is the essential workflow in one diagram:

```
+-------------------------------------------------------------------+
|                    PS Manager Quick Start                          |
+-------------------------------------------------------------------+
|                                                                   |
|  1. START     npm run dev --> open http://localhost:3000           |
|                                                                   |
|  2. ASK       Type your request in the chat input bar             |
|               Press Enter to send                                 |
|                                                                   |
|  3. REVIEW    Read the AI's response and generated code           |
|               Look at the code block carefully                    |
|                                                                   |
|  4. ACT       [Copy] - Copy code to clipboard                    |
|               [Run]  - Execute on your machine                    |
|               [Save] - Store in your script library               |
|                                                                   |
|  5. CONFIRM   Review the script in the confirmation modal         |
|               Click EXECUTE to run, or CANCEL to abort            |
|                                                                   |
|  6. READ      Check the Output Panel for results                 |
|               Green = stdout (normal output)                      |
|               Magenta = stderr (errors/warnings)                  |
|               [EXIT 0] = success, [EXIT n] = failure              |
|                                                                   |
|  7. ITERATE   Reply in chat to refine the script                 |
|               "Add error handling" / "Make it faster" /           |
|               "Fix this error: [paste error]"                     |
|                                                                   |
|  8. SAVE      When satisfied, click Save on the final version    |
|               Give it a descriptive name                          |
|               Find it later in the LIBRARY panel                  |
|                                                                   |
+-------------------------------------------------------------------+
```

---

*PS Manager v1.0 -- Training Guide*
*Generated February 2026*
