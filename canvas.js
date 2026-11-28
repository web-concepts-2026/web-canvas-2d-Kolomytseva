const canvas = document.getElementById('canvas');
const colorInput = document.getElementById('color');
const sizeInput = document.getElementById('size');
const toolSelect = document.getElementById('toolSelect');

const ctx = canvas.getContext('2d');

let lastClicked = null;
let history = [];

function saveState() {
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
}

function undo() {
    if (history.length > 0) {
        ctx.globalCompositeOperation = 'source-over';
        const prevState = history.pop();
        ctx.putImageData(prevState, 0, 0);
    }
}

function drawLine(from, to) {
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.lineWidth = sizeInput.value;

    if (toolSelect.value === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = colorInput.value;
    }

    ctx.stroke();
}

function drawStamp(x, y, type) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = colorInput.value;
    ctx.strokeStyle = colorInput.value;
    const size = Number(sizeInput.value);

    ctx.beginPath();

    if (type === 'circle') {
        ctx.arc(x, y, size * 2, 0, Math.PI * 2);
        ctx.fill();
    } else if (type === 'rect') {
        ctx.fillRect(x, y, size * 4, size * 4);
    }
}

canvas.addEventListener('mousedown', event => {
    const x = event.offsetX;
    const y = event.offsetY;
    const currentTool = toolSelect.value;

    saveState();

    if (currentTool !== 'pen' && currentTool !== 'eraser') {
        drawStamp(x, y, currentTool);
        return;
    }

    lastClicked = { x, y };
    ctx.beginPath();
});

canvas.addEventListener('mousemove', event => {
    if (!lastClicked || (toolSelect.value !== 'pen' && toolSelect.value !== 'eraser')) {
        return;
    }

    const curClicked = { x: event.offsetX, y: event.offsetY };
    drawLine(lastClicked, curClicked);
    lastClicked = curClicked;
});

canvas.addEventListener('mouseup', () => {
    lastClicked = null;
});

canvas.addEventListener('mouseleave', () => {
    lastClicked = null;
});

function clearCanvas() {
    saveState();

    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, 500, 500);
}

