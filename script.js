class AnimatedCalculator {
    constructor() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
        
        this.currentOperandElement = document.getElementById('current-operand');
        this.previousOperandElement = document.getElementById('previous-operand');
        
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        // Number buttons
        document.querySelectorAll('[data-number]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.appendNumber(button.dataset.number);
                this.createRippleEffect(e);
            });
        });
        
        // Operator buttons
        document.querySelectorAll('[data-operator]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.chooseOperation(button.dataset.operator);
                this.createRippleEffect(e);
            });
        });
        
        // Action buttons
        document.querySelectorAll('[data-action]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleAction(button.dataset.action);
                this.createRippleEffect(e);
            });
        });
        
        // Keyboard support
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardInput(e);
        });
    }
    
    createRippleEffect(e) {
        const button = e.currentTarget;
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        
        button.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }
    
    appendNumber(number) {
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }
        
        if (number === '0' && this.currentOperand === '0') return;
        if (this.currentOperand === '0' && number !== '0') {
            this.currentOperand = number;
        } else {
            this.currentOperand += number;
        }
        
        this.updateDisplay();
        this.animateNumberEntry();
    }
    
    appendDecimal() {
        if (this.shouldResetScreen) {
            this.currentOperand = '0';
            this.shouldResetScreen = false;
        }
        
        if (this.currentOperand.includes('.')) return;
        if (this.currentOperand === '') {
            this.currentOperand = '0';
        }
        
        this.currentOperand += '.';
        this.updateDisplay();
    }
    
    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        
        if (this.previousOperand !== '') {
            this.compute();
        }
        
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
        this.updateDisplay();
        this.animateOperationSelection();
    }
    
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;
        
        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.showError();
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }
        
        this.currentOperand = this.formatNumber(computation);
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
        this.animateResult();
    }
    
    formatNumber(number) {
        if (isNaN(number)) return '';
        
        // Handle very large or very small numbers
        if (Math.abs(number) > 999999999999 || (Math.abs(number) < 0.000001 && number !== 0)) {
            return number.toExponential(6);
        }
        
        // Format regular numbers
        const stringNumber = number.toString();
        if (stringNumber.length > 12) {
            return parseFloat(number.toPrecision(10)).toString();
        }
        
        return stringNumber;
    }
    
    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
        this.updateDisplay();
        this.animateClear();
    }
    
    delete() {
        if (this.currentOperand.length <= 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
        this.updateDisplay();
        this.animateDelete();
    }
    
    handleAction(action) {
        switch (action) {
            case 'clear':
                this.clear();
                break;
            case 'delete':
                this.delete();
                break;
            case 'decimal':
                this.appendDecimal();
                break;
            case 'equals':
                this.compute();
                break;
        }
    }
    
    handleKeyboardInput(e) {
        const key = e.key;
        
        // Numbers
        if (key >= '0' && key <= '9') {
            this.appendNumber(key);
        }
        
        // Operators
        switch (key) {
            case '+':
                this.chooseOperation('+');
                break;
            case '-':
                this.chooseOperation('-');
                break;
            case '*':
                this.chooseOperation('×');
                break;
            case '/':
                e.preventDefault(); // Prevent browser search
                this.chooseOperation('÷');
                break;
            case '=':
            case 'Enter':
                this.compute();
                break;
            case '.':
                this.appendDecimal();
                break;
            case 'Escape':
                this.clear();
                break;
            case 'Backspace':
                this.delete();
                break;
        }
    }
    
    updateDisplay() {
        this.currentOperandElement.textContent = this.currentOperand;
        
        if (this.operation != null) {
            this.previousOperandElement.textContent = 
                `${this.previousOperand} ${this.operation}`;
        } else {
            this.previousOperandElement.textContent = '';
        }
    }
    
    // Animation methods
    animateNumberEntry() {
        this.currentOperandElement.style.animation = 'none';
        this.currentOperandElement.offsetHeight; // Trigger reflow
        this.currentOperandElement.style.animation = 'numberSlide 0.3s ease-out';
    }
    
    animateOperationSelection() {
        // Highlight the selected operator
        document.querySelectorAll('[data-operator]').forEach(btn => {
            if (btn.dataset.operator === this.operation) {
                btn.style.animation = 'buttonPress 0.3s ease-out';
                setTimeout(() => {
                    btn.style.animation = '';
                }, 300);
            }
        });
    }
    
    animateResult() {
        this.currentOperandElement.classList.add('success');
        setTimeout(() => {
            this.currentOperandElement.classList.remove('success');
        }, 600);
    }
    
    animateClear() {
        document.querySelector('.calculator').style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            document.querySelector('.calculator').style.animation = '';
        }, 500);
    }
    
    animateDelete() {
        this.currentOperandElement.style.transform = 'translateX(-10px)';
        setTimeout(() => {
            this.currentOperandElement.style.transform = '';
        }, 150);
    }
    
    showError() {
        this.currentOperand = 'Error';
        this.updateDisplay();
        this.currentOperandElement.classList.add('error');
        
        setTimeout(() => {
            this.clear();
            this.currentOperandElement.classList.remove('error');
        }, 2000);
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AnimatedCalculator();
    
    // Add some extra visual flair
    addFloatingParticles();
});

// Add floating particles for extra visual appeal
function addFloatingParticles() {
    const particleCount = 20;
    const body = document.body;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: fixed;
            width: 4px;
            height: 4px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            pointer-events: none;
            z-index: -1;
            animation: float ${5 + Math.random() * 10}s linear infinite;
            left: ${Math.random() * 100}vw;
            animation-delay: ${Math.random() * 5}s;
        `;
        
        body.appendChild(particle);
    }
    
    // Add CSS for floating animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0% {
                transform: translateY(100vh) rotate(0deg);
                opacity: 0;
            }
            10% {
                opacity: 1;
            }
            90% {
                opacity: 1;
            }
            100% {
                transform: translateY(-100px) rotate(360deg);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}