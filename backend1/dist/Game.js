import { WebSocket } from "ws";
import { Chess } from "chess.js";
import { GAME_OVER, INIT_GAME, MOVE } from "./messages.js";
export class Game {
    player1;
    player2;
    board;
    startTime;
    constructor(player1, player2) {
        this.player1 = player1;
        this.player2 = player2;
        this.board = new Chess();
        this.startTime = new Date();
        //lets let the party know the game has been started 
        this.player1.send(JSON.stringify({
            type: INIT_GAME,
            payload: {
                color: "white"
            }
        }));
        this.player2.send(JSON.stringify({
            type: INIT_GAME,
            payload: {
                color: "Black"
            }
        }));
    }
    makeMove(socket, move) {
        // move has all the validation inbuilt init
        //now we have to validate the type of move using zod
        if (this.board.turn() === "w" && socket !== this.player1) {
            return;
        }
        if (this.board.turn() === "b" && socket !== this.player2) {
            return;
        }
        try {
            this.board.move(move);
        }
        catch (e) {
            return;
        }
        //update the board
        //push the move
        //the update bit is Handling by the library
        //check if the game is over
        if (this.board.isGameOver()) {
            //send game over message to both players
            this.player1.send(JSON.stringify({
                type: GAME_OVER,
                payload: {
                    winner: this.board.turn() === "w" ? "black" : "white",
                },
            }));
            this.player2.send(JSON.stringify({
                type: GAME_OVER,
                payload: {
                    winner: this.board.turn() === "w" ? "black" : "white",
                },
            }));
            return;
        }
        if (this.board.turn() === "b") {
            this.player2.send(JSON.stringify({
                type: MOVE,
                payload: move,
            }));
        }
        else {
            this.player1.send(JSON.stringify({
                type: MOVE,
                payload: move,
            }));
        }
    }
}
//# sourceMappingURL=Game.js.map