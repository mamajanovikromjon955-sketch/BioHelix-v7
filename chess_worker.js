(function (globalScope) {
'use strict';
const isWorkerEnv = typeof window === 'undefined' && typeof self !== 'undefined' && typeof self.importScripts === 'function';
const targetSelf = isWorkerEnv ? self : {
  _listeners: [],
  postMessage(data) {
    setTimeout(() => {
      if (typeof targetSelf.onmessage === 'function') {
        targetSelf.onmessage({ data });
      }
    }, 0);
  }
};
if (!isWorkerEnv) {
  globalScope.BioChessWorkerFallback = targetSelf;
}


const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

const PST = {
    p: [
        [  0,   0,   0,   0,   0,   0,   0,   0],
        [ 50,  50,  50,  50,  50,  50,  50,  50],
        [ 10,  10,  20,  30,  30,  20,  10,  10],
        [  5,   5,  10,  25,  25,  10,   5,   5],
        [  0,   0,   0,  20,  20,   0,   0,   0],
        [  5,  -5, -10,   0,   0, -10,  -5,   5],
        [  5,  10,  10, -20, -20,  10,  10,   5],
        [  0,   0,   0,   0,   0,   0,   0,   0]
    ],
    n: [
        [-50, -40, -30, -30, -30, -30, -40, -50],
        [-40, -20,   0,   0,   0,   0, -20, -40],
        [-30,   0,  10,  15,  15,  10,   0, -30],
        [-30,   5,  15,  20,  20,  15,   5, -30],
        [-30,   0,  15,  20,  20,  15,   0, -30],
        [-30,   5,  10,  15,  15,  10,   5, -30],
        [-40, -20,   0,   5,   5,   0, -20, -40],
        [-50, -40, -30, -30, -30, -30, -40, -50]
    ],
    b: [
        [-20, -10, -10, -10, -10, -10, -10, -20],
        [-10,   0,   0,   0,   0,   0,   0, -10],
        [-10,   0,   5,  10,  10,   5,   0, -10],
        [-10,   5,   5,  10,  10,   5,   5, -10],
        [-10,   0,  10,  10,  10,  10,   0, -10],
        [-10,  10,  10,  10,  10,  10,  10, -10],
        [-10,   5,   0,   0,   0,   0,   5, -10],
        [-20, -10, -10, -10, -10, -10, -10, -20]
    ],
    r: [
        [  0,   0,   0,   0,   0,   0,   0,   0],
        [  5,  10,  10,  10,  10,  10,  10,   5],
        [ -5,   0,   0,   0,   0,   0,   0,  -5],
        [ -5,   0,   0,   0,   0,   0,   0,  -5],
        [ -5,   0,   0,   0,   0,   0,   0,  -5],
        [ -5,   0,   0,   0,   0,   0,   0,  -5],
        [ -5,   0,   0,   0,   0,   0,   0,  -5],
        [  0,   0,   0,   5,   5,   0,   0,   0]
    ],
    q: [
        [-20, -10, -10,  -5,  -5, -10, -10, -20],
        [-10,   0,   0,   0,   0,   0,   0, -10],
        [-10,   0,   5,   5,   5,   5,   0, -10],
        [ -5,   0,   5,   5,   5,   5,   0,  -5],
        [  0,   0,   5,   5,   5,   5,   0,  -5],
        [-10,   5,   5,   5,   5,   5,   0, -10],
        [-10,   0,   5,   0,   0,   0,   0, -10],
        [-20, -10, -10,  -5,  -5, -10, -10, -20]
    ],
    k: [
        [-30, -40, -40, -50, -50, -40, -40, -30],
        [-30, -40, -40, -50, -50, -40, -40, -30],
        [-30, -40, -40, -50, -50, -40, -40, -30],
        [-30, -40, -40, -50, -50, -40, -40, -30],
        [-20, -30, -30, -40, -40, -30, -30, -20],
        [-10, -20, -20, -20, -20, -20, -20, -10],
        [ 20,  20,   0,   0,   0,   0,  20,  20],
        [ 20,  30,  10,   0,   0,  10,  30,  20]
    ]
};

const OPENING_BOOK = {
    "": ["e2e4", "d2d4", "c2c4", "g1f3"],
    "e2e4": ["e7e5", "c7c5", "e7e6", "c7c6"],
    "e2e4 e7e5": ["g1f3", "f1c4", "b1c3"],
    "e2e4 e7e5 g1f3": ["b8c6", "g8f6"],
    "e2e4 e7e5 g1f3 b8c6": ["f1b5", "f1c4", "d2d4"],
    "e2e4 c7c5": ["g1f3", "b1c3", "c2c3"],
    "e2e4 c7c5 g1f3": ["d7d6", "b8c6", "e7e6"],
    "e2e4 e7e6": ["d2d4"],
    "e2e4 e7e6 d2d4": ["d7d5"],
    "d2d4": ["d7d5", "g8f6", "e7e6"],
    "d2d4 d7d5": ["c2c4", "g1f3", "c1f4"],
    "d2d4 d7d5 c2c4": ["e7e6", "c7c6", "d5c4"],
    "d2d4 g8f6": ["c2c4", "g1f3"],
    "d2d4 g8f6 c2c4": ["e7e6", "g7g6", "c7c5"],
    "c2c4": ["e7e5", "g8f6", "c7c5"]
};

class ChessEngine {
    constructor() { this.reset(); }
    reset() {
        this.board = [
            ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
            ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
            ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
        ];
        this.turn = 'w';
        this.castling = { wK: true, wQ: true, bK: true, bQ: true };
        this.enPassant = null;
        this.halfMoveClock = 0;
        this.fullMoveNumber = 1;
        this.history = [];
        this.moveList = [];
        this.positionCounts = {};
        this.recordPosition();
    }
    isWhite(p) { return p !== null && p === p.toUpperCase(); }
    pieceColor(p) { return !p ? null : (p === p.toUpperCase() ? 'w' : 'b'); }
    inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
    coordToAlg(r, c) { return String.fromCharCode(97 + c) + (8 - r); }
    moveToAlg(m) {
        let s = this.coordToAlg(m.fromR, m.fromC) + this.coordToAlg(m.toR, m.toC);
        if (m.promotion) s += m.promotion.toLowerCase();
        return s;
    }
    getPositionHash() {
        const rows = this.board.map(row => row.map(p => p || '.').join('')).join('/');
        const cStr = (this.castling.wK ? 'K' : '') + (this.castling.wQ ? 'Q' : '') +
                     (this.castling.bK ? 'k' : '') + (this.castling.bQ ? 'q' : '');
        const epStr = this.enPassant ? `${this.enPassant.r},${this.enPassant.c}` : '-';
        return `${rows}_${this.turn}_${cStr}_${epStr}`;
    }
    recordPosition() {
        const h = this.getPositionHash();
        this.positionCounts[h] = (this.positionCounts[h] || 0) + 1;
        return h;
    }
    unrecordPosition(h) {
        if (this.positionCounts[h]) {
            this.positionCounts[h]--;
            if (this.positionCounts[h] <= 0) delete this.positionCounts[h];
        }
    }
    findKing(color) {
        const target = color === 'w' ? 'K' : 'k';
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (this.board[r][c] === target) return { r, c };
        return null;
    }
    isSquareAttacked(r, c, byColor) {
        const oppPawn = byColor === 'w' ? 'P' : 'p';
        const oppKnight = byColor === 'w' ? 'N' : 'n';
        const oppBishop = byColor === 'w' ? 'B' : 'b';
        const oppRook = byColor === 'w' ? 'R' : 'r';
        const oppQueen = byColor === 'w' ? 'Q' : 'q';
        const oppKing = byColor === 'w' ? 'K' : 'k';
        const pawnDir = byColor === 'w' ? 1 : -1;
        for (const dc of [-1, 1]) {
            const pr = r + pawnDir, pc = c + dc;
            if (this.inBounds(pr, pc) && this.board[pr][pc] === oppPawn) return true;
        }
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
            const nr = r + dr, nc = c + dc;
            if (this.inBounds(nr, nc) && this.board[nr][nc] === oppKnight) return true;
        }
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const kr = r + dr, kc = c + dc;
            if (this.inBounds(kr, kc) && this.board[kr][kc] === oppKing) return true;
        }
        for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
            let nr = r + dr, nc = c + dc;
            while (this.inBounds(nr, nc)) {
                const p = this.board[nr][nc];
                if (p) { if (p === oppRook || p === oppQueen) return true; break; }
                nr += dr; nc += dc;
            }
        }
        for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
            let nr = r + dr, nc = c + dc;
            while (this.inBounds(nr, nc)) {
                const p = this.board[nr][nc];
                if (p) { if (p === oppBishop || p === oppQueen) return true; break; }
                nr += dr; nc += dc;
            }
        }
        return false;
    }
    isInCheck(color) {
        const kp = this.findKing(color);
        return kp ? this.isSquareAttacked(kp.r, kp.c, color === 'w' ? 'b' : 'w') : false;
    }
    generatePseudoMoves(color, capturesOnly = false) {
        const moves = [];
        const opp = color === 'w' ? 'b' : 'w';
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const p = this.board[r][c];
                if (!p || this.pieceColor(p) !== color) continue;
                const t = p.toLowerCase();
                if (t === 'p') {
                    const dir = color === 'w' ? -1 : 1;
                    const startRow = color === 'w' ? 6 : 1;
                    const promoRow = color === 'w' ? 0 : 7;
                    const r1 = r + dir;
                    if (!capturesOnly && this.inBounds(r1, c) && !this.board[r1][c]) {
                        if (r1 === promoRow) {
                            for (const pr of ['Q', 'R', 'B', 'N']) moves.push({ fromR: r, fromC: c, toR: r1, toC: c, piece: p, captured: null, promotion: color === 'w' ? pr : pr.toLowerCase() });
                        } else {
                            moves.push({ fromR: r, fromC: c, toR: r1, toC: c, piece: p, captured: null });
                            const r2 = r + dir * 2;
                            if (r === startRow && !this.board[r2][c]) moves.push({ fromR: r, fromC: c, toR: r2, toC: c, piece: p, captured: null, isDoublePawn: true });
                        }
                    }
                    for (const dc of [-1, 1]) {
                        const nc = c + dc;
                        if (!this.inBounds(r1, nc)) continue;
                        const target = this.board[r1][nc];
                        if (target && this.pieceColor(target) === opp) {
                            if (r1 === promoRow) {
                                for (const pr of ['Q', 'R', 'B', 'N']) moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, piece: p, captured: target, promotion: color === 'w' ? pr : pr.toLowerCase() });
                            } else {
                                moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, piece: p, captured: target });
                            }
                        } else if (this.enPassant && this.enPassant.r === r1 && this.enPassant.c === nc) {
                            moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, piece: p, captured: this.board[r][nc], isEnPassant: true });
                        }
                    }
                } else if (t === 'n') {
                    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
                        const nr = r + dr, nc = c + dc;
                        if (!this.inBounds(nr, nc)) continue;
                        const target = this.board[nr][nc];
                        if (!target && !capturesOnly) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, piece: p, captured: null });
                        else if (target && this.pieceColor(target) === opp) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, piece: p, captured: target });
                    }
                } else if (t === 'k') {
                    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                        if (dr === 0 && dc === 0) continue;
                        const nr = r + dr, nc = c + dc;
                        if (!this.inBounds(nr, nc)) continue;
                        const target = this.board[nr][nc];
                        if (!target && !capturesOnly) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, piece: p, captured: null });
                        else if (target && this.pieceColor(target) === opp) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, piece: p, captured: target });
                    }
                    if (!capturesOnly && !this.isInCheck(color)) {
                        const homeRow = color === 'w' ? 7 : 0;
                        if (r === homeRow && c === 4) {
                            if ((color === 'w' ? this.castling.wK : this.castling.bK) && !this.board[homeRow][5] && !this.board[homeRow][6] && !this.isSquareAttacked(homeRow, 5, opp) && !this.isSquareAttacked(homeRow, 6, opp)) {
                                moves.push({ fromR: homeRow, fromC: 4, toR: homeRow, toC: 6, piece: p, captured: null, isCastle: 'K' });
                            }
                            if ((color === 'w' ? this.castling.wQ : this.castling.bQ) && !this.board[homeRow][3] && !this.board[homeRow][2] && !this.board[homeRow][1] && !this.isSquareAttacked(homeRow, 3, opp) && !this.isSquareAttacked(homeRow, 2, opp)) {
                                moves.push({ fromR: homeRow, fromC: 4, toR: homeRow, toC: 2, piece: p, captured: null, isCastle: 'Q' });
                            }
                        }
                    }
                } else {
                    const dirs = [];
                    if (t === 'r' || t === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
                    if (t === 'b' || t === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
                    for (const [dr, dc] of dirs) {
                        let nr = r + dr, nc = c + dc;
                        while (this.inBounds(nr, nc)) {
                            const target = this.board[nr][nc];
                            if (!target) {
                                if (!capturesOnly) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, piece: p, captured: null });
                            } else {
                                if (this.pieceColor(target) === opp) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, piece: p, captured: target });
                                break;
                            }
                            nr += dr; nc += dc;
                        }
                    }
                }
            }
        }
        return moves;
    }
    makeMove(move, recordHash = true) {
        const snap = {
            move,
            castling: { ...this.castling },
            enPassant: this.enPassant ? { ...this.enPassant } : null,
            halfMoveClock: this.halfMoveClock,
            fullMoveNumber: this.fullMoveNumber,
            hash: null
        };
        const { fromR, fromC, toR, toC, piece, promotion, isEnPassant, isCastle, isDoublePawn } = move;
        const color = this.pieceColor(piece);
        this.board[toR][toC] = promotion || piece;
        this.board[fromR][fromC] = null;
        if (isEnPassant) this.board[fromR][toC] = null;
        if (isCastle === 'K') { this.board[fromR][5] = this.board[fromR][7]; this.board[fromR][7] = null; }
        else if (isCastle === 'Q') { this.board[fromR][3] = this.board[fromR][0]; this.board[fromR][0] = null; }
        if (piece === 'K') { this.castling.wK = false; this.castling.wQ = false; }
        if (piece === 'k') { this.castling.bK = false; this.castling.bQ = false; }
        if (fromR === 7 && fromC === 0 || toR === 7 && toC === 0) this.castling.wQ = false;
        if (fromR === 7 && fromC === 7 || toR === 7 && toC === 7) this.castling.wK = false;
        if (fromR === 0 && fromC === 0 || toR === 0 && toC === 0) this.castling.bQ = false;
        if (fromR === 0 && fromC === 7 || toR === 0 && toC === 7) this.castling.bK = false;
        this.enPassant = isDoublePawn ? { r: (fromR + toR) / 2, c: fromC } : null;
        this.halfMoveClock = (piece.toLowerCase() === 'p' || move.captured) ? 0 : this.halfMoveClock + 1;
        if (color === 'b') this.fullMoveNumber++;
        this.turn = color === 'w' ? 'b' : 'w';
        if (recordHash) { snap.hash = this.recordPosition(); this.moveList.push(this.moveToAlg(move)); }
        this.history.push(snap);
    }
    undoMove(unrecordHash = true) {
        if (!this.history.length) return false;
        const snap = this.history.pop();
        const { move, castling, enPassant, halfMoveClock, fullMoveNumber, hash } = snap;
        if (unrecordHash && hash) { this.unrecordPosition(hash); this.moveList.pop(); }
        const { fromR, fromC, toR, toC, piece, captured, isEnPassant, isCastle } = move;
        this.board[fromR][fromC] = piece;
        if (isEnPassant) { this.board[toR][toC] = null; this.board[fromR][toC] = captured; }
        else { this.board[toR][toC] = captured || null; }
        if (isCastle === 'K') { this.board[fromR][7] = this.board[fromR][5]; this.board[fromR][5] = null; }
        else if (isCastle === 'Q') { this.board[fromR][0] = this.board[fromR][3]; this.board[fromR][3] = null; }
        this.castling = castling; this.enPassant = enPassant; this.halfMoveClock = halfMoveClock; this.fullMoveNumber = fullMoveNumber;
        this.turn = this.pieceColor(piece);
        return true;
    }
    generateLegalMoves(color = this.turn, capturesOnly = false) {
        const pseudo = this.generatePseudoMoves(color, capturesOnly);
        const legal = [];
        for (const m of pseudo) {
            this.makeMove(m, false);
            if (!this.isInCheck(color)) legal.push(m);
            this.undoMove(false);
        }
        return legal;
    }
    getGameStatus() {
        const legal = this.generateLegalMoves(this.turn);
        const inCheck = this.isInCheck(this.turn);
        const reps = this.positionCounts[this.getPositionHash()] || 0;
        if (!legal.length) return inCheck ? { status: 'checkmate', winner: this.turn === 'w' ? 'b' : 'w', inCheck: true } : { status: 'stalemate', winner: null, inCheck: false };
        if (reps >= 3) return { status: 'threefold_repetition', winner: null, inCheck };
        if (this.halfMoveClock >= 100) return { status: 'fifty_move_rule', winner: null, inCheck };
        if (this.isInsufficientMaterial()) return { status: 'insufficient_material', winner: null, inCheck };
        return { status: inCheck ? 'check' : 'playing', winner: null, inCheck };
    }
    isInsufficientMaterial() {
        const pieces = [];
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
            const p = this.board[r][c];
            if (p && p.toLowerCase() !== 'k') pieces.push(p.toLowerCase());
        }
        return pieces.length === 0 || (pieces.length === 1 && (pieces[0] === 'b' || pieces[0] === 'n'));
    }
    evaluateBoard(usePST = true) {
        let score = 0;
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
            const p = this.board[r][c];
            if (!p) continue;
            const isW = this.isWhite(p);
            const t = p.toLowerCase();
            let val = PIECE_VALUES[t];
            if (usePST) val += PST[t][isW ? r : 7 - r][c];
            score += isW ? val : -val;
        }
        return score;
    }
    orderMoves(moves) {
        return moves.sort((a, b) => {
            const sA = (a.captured ? 10 * PIECE_VALUES[a.captured.toLowerCase()] - PIECE_VALUES[a.piece.toLowerCase()] : 0) + (a.promotion ? PIECE_VALUES[a.promotion.toLowerCase()] : 0);
            const sB = (b.captured ? 10 * PIECE_VALUES[b.captured.toLowerCase()] - PIECE_VALUES[b.piece.toLowerCase()] : 0) + (b.promotion ? PIECE_VALUES[b.promotion.toLowerCase()] : 0);
            return sB - sA;
        });
    }
    quiescence(alpha, beta, maxPlayer, qDepth = 0) {
        const standPat = this.evaluateBoard(true);
        if (qDepth >= 6) return standPat;
        if (maxPlayer) {
            if (standPat >= beta) return beta;
            if (standPat > alpha) alpha = standPat;
            for (const m of this.orderMoves(this.generateLegalMoves('w', true))) {
                this.makeMove(m, false);
                const s = this.quiescence(alpha, beta, false, qDepth + 1);
                this.undoMove(false);
                if (s >= beta) return beta;
                if (s > alpha) alpha = s;
            }
            return alpha;
        } else {
            if (standPat <= alpha) return alpha;
            if (standPat < beta) beta = standPat;
            for (const m of this.orderMoves(this.generateLegalMoves('b', true))) {
                this.makeMove(m, false);
                const s = this.quiescence(alpha, beta, true, qDepth + 1);
                this.undoMove(false);
                if (s <= alpha) return alpha;
                if (s < beta) beta = s;
            }
            return beta;
        }
    }
    minimax(depth, alpha, beta, maxPlayer, opts) {
        const color = maxPlayer ? 'w' : 'b';
        const legal = this.generateLegalMoves(color);
        if (!legal.length) return this.isInCheck(color) ? (maxPlayer ? -99999 - depth : 99999 + depth) : 0;
        if (depth === 0) return opts.useQuiescence ? this.quiescence(alpha, beta, maxPlayer, 0) : this.evaluateBoard(opts.usePST);
        if (opts.useMoveOrdering) this.orderMoves(legal);
        if (maxPlayer) {
            let best = -Infinity;
            for (const m of legal) {
                this.makeMove(m, false);
                const ev = this.minimax(depth - 1, alpha, beta, false, opts);
                this.undoMove(false);
                if (ev > best) best = ev;
                if (ev > alpha) alpha = ev;
                if (beta <= alpha) break;
            }
            return best;
        } else {
            let best = Infinity;
            for (const m of legal) {
                this.makeMove(m, false);
                const ev = this.minimax(depth - 1, alpha, beta, true, opts);
                this.undoMove(false);
                if (ev < best) best = ev;
                if (ev < beta) beta = ev;
                if (beta <= alpha) break;
            }
            return best;
        }
    }
    getBestMove(difficulty = 'medium') {
        const max = this.turn === 'w';
        const legal = this.generateLegalMoves(this.turn);
        if (!legal.length) return null;

        if (difficulty === 'easy') {
            if (Math.random() < 0.35) return legal[Math.floor(Math.random() * legal.length)];
            let bestMove = legal[0], bestScore = max ? -Infinity : Infinity;
            for (const m of legal) {
                this.makeMove(m, false);
                const s = this.evaluateBoard(false) + (Math.random() * 40 - 20);
                this.undoMove(false);
                if ((max && s > bestScore) || (!max && s < bestScore)) { bestScore = s; bestMove = m; }
            }
            return bestMove;
        }

        if (difficulty === 'medium') {
            const depth = legal.length > 28 ? 2 : 3;
            const opts = { usePST: false, useQuiescence: false, useMoveOrdering: true };
            this.orderMoves(legal);
            let bestMove = legal[0], bestScore = max ? -Infinity : Infinity, alpha = -Infinity, beta = Infinity;
            for (const m of legal) {
                this.makeMove(m, false);
                const s = this.minimax(depth - 1, alpha, beta, !max, opts);
                this.undoMove(false);
                if (max) { if (s > bestScore) { bestScore = s; bestMove = m; } alpha = Math.max(alpha, s); }
                else { if (s < bestScore) { bestScore = s; bestMove = m; } beta = Math.min(beta, s); }
            }
            return bestMove;
        }

        const key = this.moveList.join(' ');
        if (OPENING_BOOK[key]) {
            const valid = legal.filter(m => OPENING_BOOK[key].includes(this.moveToAlg(m)));
            if (valid.length) return valid[Math.floor(Math.random() * valid.length)];
        }
        let pieces = 0;
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (this.board[r][c]) pieces++;
        const depth = pieces <= 14 ? 5 : 4;
        const opts = { usePST: true, useQuiescence: true, useMoveOrdering: true };
        this.orderMoves(legal);
        let bestMove = legal[0], bestScore = max ? -Infinity : Infinity, alpha = -Infinity, beta = Infinity;
        for (const m of legal) {
            this.makeMove(m, false);
            const s = this.minimax(depth - 1, alpha, beta, !max, opts);
            this.undoMove(false);
            if (max) { if (s > bestScore) { bestScore = s; bestMove = m; } alpha = Math.max(alpha, s); }
            else { if (s < bestScore) { bestScore = s; bestMove = m; } beta = Math.min(beta, s); }
        }
        return bestMove;
    }
}

const engine = new ChessEngine();

function getFullState() {
    return {
        board: engine.board.map(row => [...row]),
        turn: engine.turn,
        status: engine.getGameStatus(),
        moveHistory: [...engine.moveList],
        canUndo: engine.history.length > 0
    };
}

targetSelf.onmessageHandler = function (e) {
    const { type, payload } = e.data;
    if (type === 'INIT') {
        engine.reset();
        targetSelf.postMessage({ type: 'STATE_UPDATE', payload: getFullState() });
    } else if (type === 'GET_LEGAL_MOVES') {
        const { r, c } = payload;
        const moves = engine.generateLegalMoves(engine.turn).filter(m => m.fromR === r && m.fromC === c);
        targetSelf.postMessage({ type: 'LEGAL_MOVES', payload: { r, c, moves } });
    } else if (type === 'MAKE_MOVE') {
        const { fromR, fromC, toR, toC, promotion } = payload;
        const matched = engine.generateLegalMoves(engine.turn).find(m =>
            m.fromR === fromR && m.fromC === fromC && m.toR === toR && m.toC === toC &&
            (!m.promotion || m.promotion.toLowerCase() === (promotion || 'q').toLowerCase())
        );
        if (matched) {
            engine.makeMove(matched, true);
            targetSelf.postMessage({ type: 'MOVE_APPLIED', payload: { move: matched, state: getFullState() } });
        } else {
            targetSelf.postMessage({ type: 'INVALID_MOVE', payload });
        }
    } else if (type === 'REQUEST_AI_MOVE') {
        const start = Date.now();
        const bestMove = engine.getBestMove(payload.difficulty || 'medium');
        const thinkTimeMs = Date.now() - start;
        if (bestMove) {
            engine.makeMove(bestMove, true);
            targetSelf.postMessage({ type: 'AI_MOVE_APPLIED', payload: { move: bestMove, thinkTimeMs, state: getFullState() } });
        } else {
            targetSelf.postMessage({ type: 'STATE_UPDATE', payload: getFullState() });
        }
    } else if (type === 'UNDO') {
        const steps = (payload && payload.steps) || 1;
        let undone = 0;
        for (let i = 0; i < steps; i++) if (engine.undoMove(true)) undone++;
        targetSelf.postMessage({ type: 'UNDO_APPLIED', payload: { undone, state: getFullState() } });
    }
};

if (isWorkerEnv) {
  self.onmessage = targetSelf.onmessageHandler;
}
})(typeof self !== 'undefined' ? self : this);
