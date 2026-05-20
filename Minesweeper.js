const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let rows, mines, cols;
let board, visited, minesBoard;
const dx = [-1, -1, -1, 0, 0, 1, 1, 1];
const dy = [-1, 0, 1, -1, 1, -1, 0, 1];

//初始化棋盘
function initBoard() {
    board = Array.from({ length: rows }, () => Array(cols).fill(-1));
    visited = Array.from({ length: rows }, () => Array(cols).fill(false));
    minesBoard = Array.from({ length: rows }, () => Array(cols).fill(0));
}

//初始化随机雷区
function initMines() {
    let count = 0;
    while (count < mines) {
        const x = Math.floor(Math.random() * rows);
        const y = Math.floor(Math.random() * cols);
        if (minesBoard[x][y] !== 1) {
            minesBoard[x][y] = 1;
            count++;
        }
    }
}
//DFS展开
function dfs(x, y) {
    x = parseInt(x);
    y = parseInt(y);
    if (isValid(x, y) !== true || visited[x][y] === true || minesBoard[x][y] === 1) {
        return;
    }
    visited[x][y] = true;
    board[x][y] = countMines(x, y);
    if (board[x][y] === 0) {
        for (let i = 0; i < 8; i++) {
            const nx = x + dx[i];
            const ny = y + dy[i];
            if (isValid(nx, ny) === true && visited[nx][ny] === false) {
                dfs(nx, ny);
            }
        }
    }
}
//统计周围雷数
function countMines(x, y) {
    let count = 0;
    for (let i = 0; i < 8; i++) {
        const nx = x + dx[i];
        const ny = y + dy[i];
        if (isValid(nx, ny) === true && minesBoard[nx][ny] === 1) {
            count++;
        }
    }
    return count;
}
//判断是否胜利
function isWin() {
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            if (visited[i][j] === false && minesBoard[i][j] !== 1) {
                return false;
            }
        }
    }
    return true;
}
//显示所有地雷
function revealAll() {
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            if (minesBoard[i][j] === 1) {
                board[i][j] = 1;
            }
        }
    }
}
//打印棋盘
function printBoard() {
    let output = "  ";
    for (let i = 0; i < cols; i++) {
        // 等价 %2d  右对齐，占2位，不足左边补空格
        output += (i + 1) + " ";
    }
    output += "\n";
    for (let i = 0; i < rows; i++) {
        output += (i + 1) + " ";
        for (let j = 0; j < cols; j++) {
            if (board[i][j] === -1) {
                output += '#' + " ";
            } else if (board[i][j] === 0) {
                output += ' ' + " ";
            } else if (board[i][j] === 1 && minesBoard[i][j] === 1) {
                output += '*' + " ";
            } else {
                output += (board[i][j])+ " ";
            }
        }
        output += "\n";
    }
    console.log(output);
}
//判断边界
function isValid(x, y) {
    return x >= 0 && x < rows && y >= 0 && y < cols;
}
//清屏
function clearScreen() {
    console.clear();
}
//封装输入输出函数
function askQuestion(question) {
    return new Promise((resolve) => {//处理异步情况
        rl.question(question, (answer) => {//输入问题，等待用户输入
            resolve(answer);//输入完成后返回结果
        });
    });

}
//主函数
async function main() {
    rows = parseInt(await askQuestion("请输入行数："));
    cols = parseInt(await askQuestion("请输入列数："));
    mines = parseInt(await askQuestion("请输入雷数："));
    if(mines >= rows * cols || mines <= 0) {
        console.log("雷数不能超过棋盘大小！\n");
        return;
    }
    initBoard();
    initMines();

    while (true) {
        clearScreen();
        printBoard();
        const input = await askQuestion("请输入坐标：");//得到的是字符型
        const [x, y] = input.split(" ").map(Number)//必须转换为整数
        const rowIdx = x - 1;
        const colIdx = y - 1;
        if (visited[rowIdx][colIdx] === true) {
            console.log("该位置已翻开\n");
            continue;
        }
        if (isValid(rowIdx, colIdx) === false) {
            console.log("坐标越界\n");
            continue;
        }
        if (minesBoard[rowIdx][colIdx] === 1) {
            clearScreen();
            revealAll();
            printBoard();
            console.log("踩到雷了,游戏结束!\n");
            break;
        }
        dfs(rowIdx, colIdx);
        if(isWin() === true){
            clearScreen();
            revealAll();
            printBoard();
            console.log("恭喜！你赢了！\n");
            break;
        }
    }
    rl.close();
}
main();