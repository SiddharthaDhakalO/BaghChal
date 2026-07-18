# Bagh-Chal (बाघ चाल)

Bagh-Chal (which translates to "Tiger Move" in Nepali) is a traditional two-player strategy board game from Nepal. It is an asymmetric game where one player controls 4 tigers, and the other player controls 20 goats. The tigers 'hunt' the goats while the goats attempt to block the tigers' movements.

This repository contains a full mobile implementation of the game built with React Native and Expo, featuring a comprehensive AI engine allowing players to test their skills against computer-controlled opponents.

---

## 📸 Screenshots

<p align="center">
  <img src="./assets/home-screen.png" width="30%" alt="Home Screen" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="./assets/game-screen.png" width="30%" alt="Game Screen" />
</p>

---

## 🚀 Features

- **Three Game Modes**:
  - **Play as Goats**: Control the 20 goats and try to trap the AI tigers.
  - **Play as Tigers**: Control the 4 tigers and try to hunt down the AI goats.
  - **Local Multiplayer**: A pass-and-play mode to play against a friend on the same device.
- **5 AI Difficulty Levels**: Choose the challenge that suits you best:
  - 🌱 **Beginner**: Makes frequent mistakes; perfect for learning.
  - 📘 **Easy**: Decent strategy but still very beatable.
  - ⚔️ **Medium**: A balanced and solid challenge.
  - 🔥 **Hard**: Deep search, optimal strategy, no mistakes.
  - 🏆 **Pro**: Maximum difficulty, punishingly strong optimal play.
- **Interactive Tutorial**: A built-in "How to Play" section covering rules and basic strategies.
- **Game Controls**: Includes an **Undo** button (to rewind moves against the AI) and a **Restart** button to easily try again.
- **Beautiful UI**: Modern, dark-themed UI with fluid gradients, emojis, and clear visual indicators for valid moves and captures.

---

## 🎮 How to Play

### Board Setup
The game is played on a 5x5 point grid. Lines connect the points orthogonally, as well as diagonally in a specific pattern. 
At the start of the game, the 4 tigers are placed in the 4 corners of the board. The goats are held off the board.

### Goats
- **Goal**: Trap all 4 tigers so they have no legal moves.
- **Placement Phase**: The goats play first. During their turn, they must place one goat on any vacant point on the board.
- **Movement Phase**: Once all 20 goats are placed, the goat player can move any single goat one step along a line to an adjacent vacant point.
- *Note*: Goats cannot jump over tigers or other goats.

### Tigers
- **Goal**: Capture at least 5 goats.
- **Movement**: Tigers can move one step along a line to an adjacent vacant point.
- **Capturing**: A tiger can capture a goat by jumping over it in a straight line (along the board's drawn lines) to an empty point immediately beyond the goat. The jumped goat is removed from the board. 
- *Note*: Tigers cannot jump over other tigers, and they cannot jump over more than one goat at a time.

---

## 🤖 Technical Overview

### Tech Stack
- **Framework**: React Native + Expo (TypeScript)
- **Styling**: Vanilla React Native `StyleSheet` & `expo-linear-gradient`
- **Navigation**: Custom state-based routing (`App.tsx`)

### AI Engine (`src/game-logic/AI.ts`)
The AI uses the **Minimax algorithm with Alpha-Beta Pruning**. 
The algorithm evaluates board states based on:
1. Tigers' win/loss condition.
2. Number of goats captured vs placed on the board.
3. Tiger mobility (the number of available moves/jumps).
4. Goats' vulnerability (penalizing the goat player if they leave a goat in a position where it can be captured on the next turn).

#### Difficulty Scaling
The strength of the AI is governed by the `AIDifficulty` parameter. This configures:
- **Search Depth**: The AI looks up to 6 moves ahead depending on the game phase (Placement vs. Movement) and the difficulty setting. Shallower search depths are used for Beginner/Easy modes.
- **Randomness**: On lower difficulties, the AI has a chance (e.g., 40% on Beginner) to bypass the Minimax logic entirely and simply choose a random legal move, accurately simulating human mistakes.

---

## 📂 Project Structure

```
BaghChal/
├── App.tsx                     # Main entry point and simple navigation router
├── src/
│   ├── components/             
│   │   └── GameBoard.tsx       # The visual representation of the 5x5 board and pieces
│   ├── game-logic/             
│   │   ├── AI.ts               # Minimax algorithm and difficulty scaling
│   │   ├── GameEngine.ts       # Board topology, move validation, and game state mutations
│   │   └── types.ts            # Core TypeScript interfaces, enums, and configurations
│   └── screens/                
│       ├── HomeScreen.tsx      # Main menu 
│       ├── DifficultyScreen.tsx# Difficulty selection cards
│       ├── GameScreen.tsx      # Core gameplay screen (score, controls, board wrapper)
│       └── TutorialScreen.tsx  # Rules and instructions
```

---

## 🛠️ Setup & Installation

To run this project locally, ensure you have Node.js installed on your machine.

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Expo Server**:
   ```bash
   npx expo start
   ```

3. **Run on a Device**:
   - Download the **Expo Go** app on your iOS or Android device.
   - Scan the QR code provided in the terminal or browser window.
   - *Alternatively, run on a local iOS Simulator or Android Emulator by pressing `i` or `a` in the terminal.*

---

## 📜 License

This project is licensed under the MIT License. See the `LICENSE` file for more details.
