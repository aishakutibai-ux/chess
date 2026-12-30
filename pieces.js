let parentDiv = document.querySelector("#board"); //board in html

//old code
let letters = "abcdefgh".split(""); //coords of board
let numbers = "87654321".split(""); //coords of board in numbers
//"rhbqkbhr/pppppppp/8/8/8/8/PPPPPPPP/RHBQKBHR"
let fen = "rhbqkbhr/pppppppp/8/8/8/8/PPPPPPPP/RHBQKBHR".split("/"); //chesspieces

let turn = true;

let rw1 = true;
let rw2 = true;

let rb1 = true;
let rb2 = true; 

let selected = null; //selected cell

let lastMove = null; //for en passant
let move = 0;

let wkr = null;
let wkc = null;
let bkr = null;
let bkc = null;

let playercolor = true;

let board = []; //boards logicc
let robo = [];
fen.forEach(row => {
    const curr = [];
    const furr = [];
    for (const char of row) {
        if ("12345678".includes(char)) {
            curr.push(...Array(parseInt(char)).fill(" "));
        } else {
            curr.push(char);
        }
    }
    for (const carr of row){
        if ("12345678".includes(carr)) {
            furr.push(...Array(parseInt(carr)).fill(" "));
        }
        if("RHBQKP".includes(carr)){
            furr.push(" ")
        }
        if("rhbqkp".includes(carr)){
            furr.push(carr);
        }
    }
    robo.push(furr);
    board.push(curr);
}); //doing super listttt for boardd

console.log(robo)


function white(char){
    if("RHBQKP".includes(char)){
        return true;
    }
    else if("rhbkqp".includes(char)){
        return false
    }
    else{
        return null;
    }
}

function imgpath(char){
    let path = null;
    if(white(char) == true){
        path = "piecesicons/" + "w" + char.toLowerCase() + ".svg.webp";
        return path;
    }
    else if(white(char) == false){
        path = "piecesicons/" + "b" + char.toLowerCase() + ".svg.webp";
        return path;
    }
}

function clear(FromRow, ToRow, FromCol, ToCol){ //clearing path
    let stepI = Math.sign(ToRow - FromRow);
    let stepJ = Math.sign(ToCol - FromCol);
    let r = FromRow + stepI;
    let c = FromCol + stepJ;

    while(r != ToRow || c != ToCol){
        if(board[r][c] == " "){
            c+=stepJ;
            r+=stepI;
        }
        else{
            return false;
        }
    }
    return true;
}

function moveto(char, FromRow, ToRow, FromCol, ToCol){
    let dRow = Math.abs(ToRow - FromRow);
    let dCol = Math.abs(ToCol - FromCol);

    let dir = null;
    let startRow = null
    if(white(board[FromRow][FromCol]) == false){
        dir = 1;
        startRow = 1;
    }
    else{
        dir = -1;
        startRow = 6;
    }

    if(FromCol == ToCol && FromRow == ToRow){
        return false;
    }
    if("rR".includes(char)){
        if(dRow * dCol < 1){
            return clear(FromRow, ToRow, FromCol, ToCol);
        }
        else{return false;}
            
    }
    else if("bB".includes(char)){
        if(dRow === dCol){
            return clear(FromRow, ToRow, FromCol, ToCol);
        }
        else{return false;}
    }
    else if("qQ".includes(char)){
        if((dRow === dCol) || (dRow * dCol < 1)){
            return clear(FromRow, ToRow, FromCol, ToCol);
        }
        else{
            return false;
        }
    }
    else if("Hh".includes(char)){
        if((dRow * dCol) == 2){
            return true;
        }
        else{return false;}
    }
    else if("Pp".includes(char)){
        if((ToRow == (FromRow + dir*2) && (dCol == 0)) && board[ToRow][ToCol] == " " && FromRow == startRow){
            return clear(FromRow, ToRow, FromCol, ToCol);
        }
        else{
            if((ToRow == (FromRow + dir) && (dCol == 0)) && board[ToRow][ToCol] == " "){
                return true;
            }
            else if(board[ToRow][ToCol] != " " && ToRow == (FromRow + dir) && (dCol == 1)){
                return true;
            }
            
            else{return false;}
        }
        
    }
    else if("Kk".includes(char)){
        if((dRow * dCol == 1)||(dRow == 0 && dCol == 1)||(dRow == 1 && dCol == 0)){
            return canmove(char, ToRow, ToCol);
        }
        else{ return false;}
    }
    else{return true;}
    
}

function choice(char, FromRow, FromCol, ToRow){
    let endrow = null
    if(white(board[FromRow][FromCol]) == false){
        endrow = 7;
    }
    else{
        endrow = 0;
    }

    if("Pp".includes(char)){
        if(ToRow == endrow){
            return true;
        }
        else{ return false}
    }
    else{
        return false;
    }
}

function enpassant(char, FromRow, ToRow, FromCol, ToCol){

    if(lastMove == null){ return false;}

    let dir = null;
    let pupupu = null;
    let enemy = null;

    if(white(board[FromRow][FromCol]) == false){
        dir = 1;
        pupupu = "p";
        enemy = "P";
    }
    else{
        dir = -1;
        pupupu = "P";
        enemy = "p";
    }

    let jump = Math.abs(lastMove.tor - lastMove.fromr);
    
    if(lastMove.piece == enemy && jump == 2 && ((FromCol == lastMove.toc + 1) || (FromCol == lastMove.toc - 1))){
        if(pupupu.includes(char)){
            if(board[ToRow][ToCol] == " " && ToRow == (FromRow + dir) && ToCol == lastMove.toc && FromRow == lastMove.tor){
                return true;
            }
            else{ return false;}
        }
        else{return false;}
    }
    else{ return false;}

}

function checking(){

    if(board[0][4] != "k"){
        rb1 = rb2 = false;
    }
    if(board[7][4] != "K"){
        rw1 = rw2 = false;
    }

    if(board[7][0] != "R"){
        rw1 = false;
    }
    if(board[7][7] != "R"){
        rw2 = false;
    }
    if(board[0][0] != "r"){
        rb1 = false;
    }
    if(board[0][7] != "r"){
        rb2 = false;
    }

}

function rooking(char, FromCol, ToCol, FromRow, ToRow){

    let dCol = ToCol - FromCol;

    if("K".includes(char) && (ToRow - FromRow) == 0){
        if(rw1 == true && dCol == -2){
            return clear(FromRow, ToRow, FromCol, 0);
        }
        else if(rw2 == true && dCol == 2){
            return clear(FromRow, ToRow, FromCol, 7);
        }
        else{ return false;}
    }
    else if("k".includes(char) && (ToRow - FromRow) == 0){
        if(rb1 == true && dCol == -2){
            return clear(FromRow, ToRow, FromCol, 0);
        }
        else if(rb2 == true && dCol == 2){
            return clear(FromRow, ToRow, FromCol, 7);
        }
        else{ return false;}
    }
    else{ return false;}
}

function pross(fr, tr, fc, tc){

    let castle = rooking(board[fr][fc], fc, tc, fr, tr)
    board[tr][tc] = board[fr][fc];

    if(castle == true){
        if(board[tr][tc] == "K"){
            rw1 = false;
            rw2 = false;
            if((tc - fc) == -2){
                board[tr][tc+1] = "R"
                board[7][0] = " "
            }
            else{
                board[tr][tc-1] = "R"
                board[7][7] = " "
            }
        }
        if(board[tr][tc] == "k"){
            rb1 = false;
            rb2 = false;
            if((tc - fc) == -2){
                board[tr][tc+1] = "r"
                board[0][0] = " "
            }
            else{
                board[tr][tc-1] = "r"
                board[0][7] = " "
            }
        }
    }

    board[fr][fc] = " ";

    lastMove = {
        piece: board[tr][tc],
        fromr: fr,
        tor: tr,
        fromc: fc,
        toc: tc
    };

    console.log(lastMove);

    selected = null;
    turn = !turn;
    move++;
    console.log(move);

    checking();

    render();
}
let kpos = null;

function canmove(char, i, j){
    
    for(let g = 0; g < 8; g++){
        for(let h = 0; h < 8; h++){
            let dRow = Math.abs(i - g);
            let dCol = Math.abs(j - h);

            let dir = null;
            let piece = null;
            if(white(char) == true){
                dir = 1;
                piece = "p"
            }
            else{
                dir = -1;
                piece = "P"
            }

            if(board[g][h] == " " || white(board[i][j])){
                continue;
            }
            if("K".includes(char)){
                if((board[g][h] == "k" ) && ((dRow * dCol == 1)||(dRow == 0 && dCol == 1)||(dRow == 1 && dCol == 0))){
                    return false;
                }
            }
            else if("k".includes(char)){
                if((board[g][h] == "K" ) && ((dRow * dCol == 1)||(dRow == 0 && dCol == 1)||(dRow == 1 && dCol == 0))){
                    return false;
                }
            }
            if((board[g][h] != "k" && board[g][h] != "K" && "Pp".includes(board[g][h]) == false) && moveto(board[g][h], g, i, h, j) && white(board[g][h]) != turn){
                return false;
            }
            if(piece.includes(board[g][h]) && white(char) == turn){
                if(board[i][j] == " " && i == (g + dir) && (dCol == 1)){
                    return false;
                }
            }

            
        }
    }
    return true;
}

function checkmate(popo, row, col){
    if(popo == null || white(board[row][col]) == true || board[row][col] == " "){ return false;}
    else{
        if(moveto(board[row][col], row, popo[0], col, popo[1]) == true){
            return true;
        }
        else{return false;}
    }
}

let checked = false;
let attackingpos = [];

function render() { //renderingg board
    parentDiv.innerHTML = ""; //hollowing out board

    for (let i = 0; i < 8; i++) {
        let DivRow = document.createElement("div");
        DivRow.setAttribute("class", "div-row");

        for (let j = 0; j < 8; j++) {
            let DivData = document.createElement("div");
            let BoxId = letters[j] + numbers[i];

            if ((i + j) % 2 == 0) {
                DivData.setAttribute("class", "piece-box white-box");
                DivData.setAttribute("id", BoxId);
                DivRow.appendChild(DivData);
            } 
            else {
                DivData.setAttribute("class", "piece-box black-box");
                DivData.setAttribute("id", BoxId);
                DivRow.appendChild(DivData);
            }

            if(board[i][j] != " "){
                let img = document.createElement("img");
                img.src = imgpath(board[i][j])
                DivData.appendChild(img);
            }

            if(selected != null && selected[0] == i && selected[1] == j){
                DivData.classList.add("selected");
            }
            if(selected != null && white(board[i][j]) != turn && ((moveto(board[selected[0]][selected[1]], selected[0], i, selected[1], j) == true)  || (enpassant(board[selected[0]][selected[1]], selected[0], i, selected[1], j) == true || (rooking(board[selected[0]][selected[1]], selected[1], j, selected[0], i) == true)))){
                DivData.classList.add("available");
            }
            
            // if(selected != null && canmove(board[selected[0]][selected[1]], i, j) == false){
            //     DivData.classList.add("canmoveto");
            // }

            if("K".includes(board[i][j])){
                kpos = [i, j];
                console.log(kpos);
            }

            if(checkmate(kpos, i, j) == true){
                console.log("check!")
                checked = true;
                attackingpos = [i, j];
                console.log(checked)
            }
            DivData.addEventListener("click", () => {
                if (selected == null && board[i][j] != " " && white(board[i][j]) ==  turn) {
                    selected = [i, j];
                    render();
                } 
                else if(selected !== null) {
                    if(white(board[i][j]) == turn){
                        selected = [i, j];
                        render();
                    }
                    if(checked == false){
                        if((white(board[i][j]) === !turn || board[i][j] == " ") && moveto(board[selected[0]][selected[1]], selected[0], i, selected[1], j) == true){

                            if(choice(board[selected[0]][selected[1]], selected[0], selected[1], i) == true){
                                if(white(board[selected[0]][selected[1]]) == true){
                                    board[selected[0]][selected[1]] = "Q";
                                }
                                else{
                                    board[selected[0]][selected[1]] = "q";
                                }  
                            }

                            pross(selected[0], i, selected[1], j);
                        }
                        else if(enpassant(board[selected[0]][selected[1]], selected[0], i, selected[1], j) == true){
                            if(white(board[selected[0]][selected[1]]) == true){
                                board[i+1][j] = " ";
                            }
                            else{
                                board[i-1][j] = " ";
                            }
                            pross(selected[0], i, selected[1], j);
                        }
                        else if(rooking(board[selected[0]][selected[1]], selected[1], j, selected[0], i) == true){
                            pross(selected[0], i, selected[1], j);
                        }
                    }
                    else if(checked == true){
                        if(moveto(board[selected[0]][selected[1]], selected[0], attackingpos[0], selected[1], attackingpos[1]) == true){
                            //
                            console.log("allowed: eat attacker");
                            pross(selected[0], attackingpos[0], selected[1], attackingpos[1]);
                            //
                        }
                        else if("K".includes(board[selected[0]][selected[1]])){
                            if(moveto(board[selected[0]][selected[1]], selected[0], i, selected[1], j) == true){
                                console.log("allowed: king move");
                                //
                                pross(selected[0], i, selected[1], j);
                                checked = false;
                                //
                            }
                        }
                        else if(moveto(board[selected[0]][selected[1]], selected[0], attackingpos[0], selected[1], attackingpos[1]) == false){
                            let stepI = Math.sign(attackingpos[0] - kpos[0]);
                            let stepJ = Math.sign(attackingpos[1] - kpos[1]);
                            let r = kpos[0] + stepI;
                            let c = kpos[1] + stepJ;
                            let rs = [];
                            let cs = [];

                            while(r != attackingpos[0] || c != attackingpos[1]){
                                if(board[r][c] == " "){
                                    rs.push([r, c]);
                                    c+=stepJ;
                                    r+=stepI;
                                }
                                else{
                                    break;
                                }
                                console.log(rs)
                            }
                            if(rs.includes([i, j]) && moveto(board[selected[0]][selected[1]], selected[0], i, selected[1], j) == true){
                                console.log("trying to block");

                                pross(selected[0], i, selected[1], j);
                                rs = [];
                                cs = [];
                                checked = false;
                            }
                            else{
                                console.log("blocked: no valid move");

                            }
                        }
                    }
                    else{
                        return null
                    }
                }
                // else if(playercolor != turn){
                //     let randomrow = null; 
                //     let r = Math.random * (board.length + 1);
                //     console.log(r);
                //     // let c = Math.floor(Math.random * (robo[r].length));
                //     // for(let k = 0; k < robo.length; k++){
                //     //     if(robo[r][c] != " "){
                //     //         randomrow = r;
                //     //         console.log(randomrow)
                //     //     };
                //     // }
                    
                //     // let randomcol = Math.floor(Math.random() * robo[randomrow].length);
                //     // if((white(board[i][j]) === playercolor || board[i][j] == " ") && moveto(board[selected[0]][selected[1]], selected[0], i, selected[1], j) == true){

                //     //     if(choice(board[selected[0]][selected[1]], selected[0], selected[1], i) == true){
                //     //         if(white(board[selected[0]][selected[1]]) == true){
                //     //             board[selected[0]][selected[1]] = "Q";
                //     //         }
                //     //         else{
                //     //             board[selected[0]][selected[1]] = "q";
                //     //         }  
                //     //     }

                //     //     pross(selected[0], i, selected[1], j);
                //     // }
                // }
                else{
                    console.log("dont mtch turn")
                } 
                             
            });
        }
        parentDiv.appendChild(DivRow);
    }
}

render();
