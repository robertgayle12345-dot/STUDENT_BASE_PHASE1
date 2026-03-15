import { supabase } from '../../scripts/supabase.js';
import { updateAccountBtn } from '../../scripts/auth.js';

// Custom quiz loading
const urlParams = new URLSearchParams(window.location.search);
const customId = urlParams.get('custom');
let questions = [];
let currentQuiz = null;

async function loadCustomQuiz() {
  if (!customId) return false;

  const { data: quiz } = await supabase
    .from('quizzes')
    .select('*')
    .eq('id', customId)
    .single();

  if (!quiz) {
    window.location.href = '../dashboard.html';
    return false;
  }

  // Set currentQuiz for export
  currentQuiz = quiz;

  questions = quiz.questions.map(q => ({
    question: q.text,
    options: q.choices.filter(c => c && c.trim() !== ''),
    answer: q.choices[q.answer]
  }));

  const titleEls = document.querySelectorAll('#quizTitle, #page-title, #subject-title');
  titleEls.forEach(el => {
    if (el.id === 'subject-title') el.textContent = quiz.subject;
    else el.textContent = quiz.title;
  });

// Show export button
  const exportContainer = document.getElementById('exportContainer');
  if (exportContainer) exportContainer.style.display = 'block';
  const exportWrapper = document.getElementById('exportWrapper');
  if (exportWrapper) exportWrapper.style.display = 'inline-block';

  return true;
}

// Quiz State
let currentQuestion = 0;
let answers = [];
let timerInterval = null;
let timeRemaining = 0;

// Read settings from localStorage
const settings = JSON.parse(localStorage.getItem("quizSettings"));

if (settings) {
    console.log("Quiz Type:", settings.type);
    console.log("Timer:", settings.timer);
}

// Get parameters from URL query
function getSubject() {
    const params = new URLSearchParams(window.location.search);
    return params.get('subject') || 'math';
}

function getQuizType() {
    const params = new URLSearchParams(window.location.search);
    return params.get('type') || 'random';
}

function getTimer() {
    const params = new URLSearchParams(window.location.search);
    return params.get('timer') || '0';
}

// Get subject display name
function getSubjectName(subject) {
    const subjects = {
        'math': 'Mathematics',
        'english': 'English',
        'biology': 'Biology',
        'chemistry': 'Chemistry',
        'physics': 'Physics',
        'social': 'Social Studies',
        'spanish': 'Spanish',
        'history': 'History',
        'geography': 'Geography',
        'accounts': 'Principles of Accounts',
        'business': 'Principles of Business',
        'it': 'Information Technology'
    };
    return subjects[subject] || 'Mathematics';
}

// Timer functions
function startTimer(minutes) {
    if (minutes <= 0) return;
    
    timeRemaining = minutes * 60;
    
    // Add timer display to the header
    const quizRight = document.querySelector('.quiz-right');
    if (quizRight) {
        const timerDisplay = document.createElement('div');
        timerDisplay.id = 'timerDisplay';
        timerDisplay.className = 'timer-display';
        timerDisplay.style.cssText = 'margin-left: 15px; font-weight: 600; color: #ff6600;';
        quizRight.appendChild(timerDisplay);
    }
    
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();
        
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            // Time's up - auto submit
            calculateScore();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const timerDisplay = document.getElementById('timerDisplay');
    if (timerDisplay) {
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        // Change color when time is running low
        if (timeRemaining <= 60) {
            timerDisplay.style.color = '#dc143c';
        }
    }
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// Shuffle array helper function
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Generate Math Questions
function generateMathQuestion() {
    const types = ['algebra', 'geometry', 'arithmetic'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    let question, answer, options;
    
    if (type === 'algebra') {
        const a = Math.floor(Math.random() * 9) + 2;
        const b = Math.floor(Math.random() * 20) + 1;
        const x = Math.floor(Math.random() * 10) + 1;
        const c = a * x + b;
        
        question = `Solve for x: ${a}x + ${b} = ${c}`;
        answer = x;
        
        options = [
            answer,
            answer + Math.floor(Math.random() * 3) + 1,
            Math.abs(answer - Math.floor(Math.random() * 3) - 1),
            answer + Math.floor(Math.random() * 5) + 2
        ];
    } else if (type === 'geometry') {
        const isArea = Math.random() > 0.5;
        
        if (isArea) {
            const length = Math.floor(Math.random() * 10) + 2;
            const width = Math.floor(Math.random() * 10) + 2;
            question = `Find the area of a rectangle with length ${length} and width ${width}.`;
            answer = length * width;
        } else {
            const length = Math.floor(Math.random() * 10) + 2;
            const width = Math.floor(Math.random() * 10) + 2;
            question = `Find the perimeter of a rectangle with length ${length} and width ${width}.`;
            answer = 2 * (length + width);
        }
        
        options = [
            answer,
            answer + Math.floor(Math.random() * 10) + 1,
            Math.abs(answer - Math.floor(Math.random() * 10) - 1),
            answer + Math.floor(Math.random() * 5) + 5
        ];
    } else {
        const ops = ['+', '-', '*'];
        const op = ops[Math.floor(Math.random() * 3)];
        
        const a = Math.floor(Math.random() * 20) + 1;
        const b = Math.floor(Math.random() * 20) + 1;
        
        if (op === '+') {
            question = `Calculate: ${a} + ${b}`;
            answer = a + b;
        } else if (op === '-') {
            const larger = Math.max(a, b);
            const smaller = Math.min(a, b);
            question = `Calculate: ${larger} - ${smaller}`;
            answer = larger - smaller;
        } else {
            question = `Calculate: ${a} × ${b}`;
            answer = a * b;
        }
        
        options = [
            answer,
            answer + Math.floor(Math.random() * 5) + 1,
            Math.max(0, answer - Math.floor(Math.random() * 5) - 1),
            answer + Math.floor(Math.random() * 10) + 5
        ];
    }
    
    options = [...new Set(options)];
    while (options.length < 4) {
        options.push(answer + Math.floor(Math.random() * 20) - 10);
        options = [...new Set(options)];
    }
    options = options.map(opt => parseFloat(opt.toFixed(2)));
    options = shuffleArray(options);
    
    return { question, options, answer };
}

// Generate English Questions
function generateEnglishQuestion() {
    const types = ['vocabulary', 'grammar'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    if (type === 'vocabulary') {
        const words = [
            { word: 'Ubiquitous', meaning: 'Present everywhere' },
            { word: 'Ephemeral', meaning: 'Lasting a short time' },
            { word: 'Pragmatic', meaning: 'Dealing with things sensibly' },
            { word: 'Eloquent', meaning: 'Fluent or persuasive in speaking' },
            { word: 'Resilient', meaning: 'Able to recover quickly' },
            { word: 'Ambiguous', meaning: 'Open to more than one interpretation' },
            { word: 'Meticulous', meaning: 'Showing great attention to detail' },
            { word: 'Novice', meaning: 'A person new to a field' }
        ];
        
        const selected = words[Math.floor(Math.random() * words.length)];
        const otherWords = words.filter(w => w.word !== selected.word);
        const shuffled = shuffleArray(otherWords).slice(0, 3);
        
        const options = shuffleArray([selected.meaning, ...shuffled.map(w => w.meaning)]);
        
        return {
            question: `What is the meaning of "${selected.word}"?`,
            options: options,
            answer: selected.meaning
        };
    } else {
        const grammarQuestions = [
            {
                question: 'Choose the correct sentence:',
                options: [
                    'She don\'t like apples.',
                    'She doesn\'t like apples.',
                    'She not like apples.',
                    'She no like apples.'
                ],
                answer: 'She doesn\'t like apples.'
            },
            {
                question: 'Choose the correct plural form:',
                options: ['Childs', 'Children', 'Childrens', 'Childern'],
                answer: 'Children'
            },
            {
                question: 'Choose the correct form:',
                options: [
                    'He is taller than me.',
                    'He is taller than I.',
                    'He is more tall than me.',
                    'He is more tall than I.'
                ],
                answer: 'He is taller than I.'
            },
            {
                question: 'Select the correct sentence:',
                options: [
                    'Their going to the store.',
                    'They\'re going to the store.',
                    'There going to the store.',
                    'Theyre going to the store.'
                ],
                answer: 'They\'re going to the store.'
            },
            {
                question: 'Choose the correct pronoun:',
                options: [
                    'Between you and I',
                    'Between you and me',
                    'Between you and myself',
                    'Between you and yours'
                ],
                answer: 'Between you and me'
            }
        ];
        
        const selected = grammarQuestions[Math.floor(Math.random() * grammarQuestions.length)];
        return {
            question: selected.question,
            options: shuffleArray([...selected.options]),
            answer: selected.answer
        };
    }
}

// Generate Science Questions
function generateScienceQuestion(subject) {
    const questions = {
        biology: [
            { question: 'What is the powerhouse of the cell?', options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi apparatus'], answer: 'Mitochondria' },
            { question: 'What is the process by which plants make food?', options: ['Respiration', 'Photosynthesis', 'Fermentation', 'Transpiration'], answer: 'Photosynthesis' },
            { question: 'What is the basic unit of life?', options: ['Atom', 'Molecule', 'Cell', 'Tissue'], answer: 'Cell' },
            { question: 'What type of cell division produces gametes?', options: ['Mitosis', 'Meiosis', 'Binary fission', 'Budding'], answer: 'Meiosis' },
            { question: 'What is the function of red blood cells?', options: ['Fight infection', 'Carry oxygen', 'Clot blood', 'Produce hormones'], answer: 'Carry oxygen' }
        ],
        chemistry: [
            { question: 'What is the atomic number of Carbon?', options: ['4', '6', '8', '12'], answer: '6' },
            { question: 'What type of bond involves sharing electrons?', options: ['Ionic', 'Covalent', 'Metallic', 'Hydrogen'], answer: 'Covalent' },
            { question: 'What is the pH of neutral water?', options: ['0', '7', '10', '14'], answer: '7' },
            { question: 'What gas is released when an acid reacts with a metal?', options: ['Oxygen', 'Nitrogen', 'Hydrogen', 'Carbon dioxide'], answer: 'Hydrogen' },
            { question: 'What is the chemical formula for water?', options: ['H2O', 'CO2', 'NaCl', 'O2'], answer: 'H2O' }
        ],
        physics: [
            { question: 'What is the unit of force?', options: ['Joule', 'Watt', 'Newton', 'Pascal'], answer: 'Newton' },
            { question: 'What is the speed of light approximately?', options: ['3 × 10^6 m/s', '3 × 10^8 m/s', '3 × 10^10 m/s', '3 × 10^4 m/s'], answer: '3 × 10^8 m/s' },
            { question: 'What type of lens is used to correct nearsightedness?', options: ['Convex', 'Concave', 'Bifocal', 'Plano'], answer: 'Concave' },
            { question: 'What is the law that states mass cannot be created or destroyed?', options: ['Newton\'s Law', 'Ohm\'s Law', 'Law of Conservation of Mass', 'Boyle\'s Law'], answer: 'Law of Conservation of Mass' },
            { question: 'What is the SI unit of electric current?', options: ['Volt', 'Watt', 'Ampere', 'Ohm'], answer: 'Ampere' }
        ]
    };
    
    const subjectQuestions = questions[subject] || questions.biology;
    const selected = subjectQuestions[Math.floor(Math.random() * subjectQuestions.length)];
    
    return {
        question: selected.question,
        options: shuffleArray([...selected.options]),
        answer: selected.answer
    };
}

// Generate Social Studies Questions
function generateSocialQuestion() {
    const questions = [
        { question: 'What is the capital of Jamaica?', options: ['Kingston', 'Port of Spain', 'Bridgetown', 'Havana'], answer: 'Kingston' },
        { question: 'Who was the first Prime Minister of Trinidad and Tobago?', options: ['Eric Williams', 'George Chambers', 'A. N. R. Robinson', 'Kamla Persad-Bissessar'], answer: 'Eric Williams' },
        { question: 'What year did CARICOM be established?', options: ['1973', '1960', '1985', '1990'], answer: '1973' },
        { question: 'What is the main export of Caribbean islands?', options: ['Oil', 'Bananas', 'Sugar cane', 'Coffee'], answer: 'Sugar cane' },
        { question: 'What is the Caribbean Community (CARICOM) primarily focused on?', options: ['Military', 'Economic integration', 'Religious unity', 'Sports'], answer: 'Economic integration' }
    ];
    
    const selected = questions[Math.floor(Math.random() * questions.length)];
    return {
        question: selected.question,
        options: shuffleArray([...selected.options]),
        answer: selected.answer
    };
}

// Generate History Questions
function generateHistoryQuestion() {
    const questions = [
        { question: 'When did Columbus first arrive in the Caribbean?', options: ['1492', '1498', '1502', '1510'], answer: '1492' },
        { question: 'What was the system of forced labor in the Caribbean called?', options: ['Feudalism', 'Slavery', 'Indentureship', 'Apprenticeship'], answer: 'Slavery' },
        { question: 'What year did slavery end in the British Caribbean?', options: ['1834', '1807', '1865', '1900'], answer: '1834' },
        { question: 'Who led the Haitian Revolution?', options: ['Simon Bolivar', 'Toussaint Louverture', 'Jose de San Martin', 'Marcus Garvey'], answer: 'Toussaint Louverture' },
        { question: 'What was the name of the movement for Black Power in the 1960s/70s?', options: ['Pan-Africanism', 'Black Power Movement', 'Negritude', 'Rastafarianism'], answer: 'Black Power Movement' }
    ];
    
    const selected = questions[Math.floor(Math.random() * questions.length)];
    return {
        question: selected.question,
        options: shuffleArray([...selected.options]),
        answer: selected.answer
    };
}

// Generate Geography Questions
function generateGeographyQuestion() {
    const questions = [
        { question: 'What is the longest river in the Caribbean?', options: ['Orinoco', 'Amazon', 'Magdalena', 'Rio Grande'], answer: 'Orinoco' },
        { question: 'What type of climate does the Caribbean have?', options: ['Temperate', 'Tropical', 'Arid', 'Continental'], answer: 'Tropical' },
        { question: 'What is a hurricane?', options: ['Earthquake', 'Tropical cyclone', 'Volcanic eruption', 'Tsunami'], answer: 'Tropical cyclone' },
        { question: 'What is the largest island in the Caribbean?', options: ['Jamaica', 'Cuba', 'Hispaniola', 'Puerto Rico'], answer: 'Cuba' },
        { question: 'What are coral reefs made of?', options: ['Rock', 'Sand', 'Calcium carbonate', 'Volcanic material'], answer: 'Calcium carbonate' }
    ];
    
    const selected = questions[Math.floor(Math.random() * questions.length)];
    return {
        question: selected.question,
        options: shuffleArray([...selected.options]),
        answer: selected.answer
    };
}

// Generate Spanish Questions
function generateSpanishQuestion() {
    const questions = [
        { question: 'How do you say "Hello" in Spanish?', options: ['Adiós', 'Hola', 'Gracias', 'Por favor'], answer: 'Hola' },
        { question: 'What is "water" in Spanish?', options: ['Fuego', 'Tierra', 'Agua', 'Aire'], answer: 'Agua' },
        { question: 'How do you say "Thank you" in Spanish?', options: ['Por favor', 'Gracias', 'De nada', 'Lo siento'], answer: 'Gracias' },
        { question: 'What is "the house" in Spanish?', options: ['La casa', 'El casa', 'Las casas', 'Los casas'], answer: 'La casa' },
        { question: 'How do you say "Good morning" in Spanish?', options: ['Buenas noches', 'Buenas tardes', 'Buenos días', 'Hola'], answer: 'Buenos días' }
    ];
    
    const selected = questions[Math.floor(Math.random() * questions.length)];
    return {
        question: selected.question,
        options: shuffleArray([...selected.options]),
        answer: selected.answer
    };
}

// Generate Business Questions
function generateBusinessQuestion() {
    const questions = [
        { question: 'What is the primary function of a business?', options: ['To make profits', 'To provide employment', 'To serve customers', 'To pay taxes'], answer: 'To make profits' },
        { question: 'What is the law of supply and demand?', options: ['Prices go up when supply increases', 'Prices go down when demand increases', 'Prices go up when demand exceeds supply', 'Prices are always stable'], answer: 'Prices go up when demand exceeds supply' },
        { question: 'What is a sole trader?', options: ['A company with many owners', 'A business owned by one person', 'A government business', 'A non-profit organization'], answer: 'A business owned by one person' },
        { question: 'What is marketing?', options: ['Selling products', 'Promoting products', 'Producing goods', 'Managing finances'], answer: 'Promoting products' },
        { question: 'What is the purpose of an audit?', options: ['To make profits', 'To examine financial records', 'To hire employees', 'To advertise products'], answer: 'To examine financial records' }
    ];
    
    const selected = questions[Math.floor(Math.random() * questions.length)];
    return {
        question: selected.question,
        options: shuffleArray([...selected.options]),
        answer: selected.answer
    };
}

// Generate Accounts Questions
function generateAccountsQuestion() {
    const questions = [
        { question: 'What is an asset?', options: ['Money owed', 'Resources owned', 'Revenue earned', 'Expenses incurred'], answer: 'Resources owned' },
        { question: 'What is the accounting equation?', options: ['Assets = Liabilities', 'Assets = Liabilities + Capital', 'Revenue = Expenses', 'Capital = Assets - Liabilities'], answer: 'Assets = Liabilities + Capital' },
        { question: 'What is depreciation?', options: ['Increase in asset value', 'Decrease in asset value over time', 'Payment of debt', 'Collection of revenue'], answer: 'Decrease in asset value over time' },
        { question: 'What is a balance sheet?', options: ['Statement of income', 'Statement of financial position', 'Cash flow statement', 'Trial balance'], answer: 'Statement of financial position' },
        { question: 'What is the double entry system?', options: ['Recording transactions twice', 'Every debit has a corresponding credit', 'Two sets of books', 'Two accounting periods'], answer: 'Every debit has a corresponding credit' }
    ];
    
    const selected = questions[Math.floor(Math.random() * questions.length)];
    return {
        question: selected.question,
        options: shuffleArray([...selected.options]),
        answer: selected.answer
    };
}

// Generate IT Questions
function generateITQuestion() {
    const questions = [
        { question: 'What does CPU stand for?', options: ['Central Processing Unit', 'Computer Personal Unit', 'Central Program Unit', 'Computer Processing Unit'], answer: 'Central Processing Unit' },
        { question: 'What is software?', options: ['Physical parts of computer', 'Programs and applications', 'Internet connection', 'User manual'], answer: 'Programs and applications' },
        { question: 'What does RAM stand for?', options: ['Read Access Memory', 'Random Access Memory', 'Run Access Memory', 'Rapid Access Memory'], answer: 'Random Access Memory' },
        { question: 'What is a virus in computing?', options: ['A type of hardware', 'Malicious software', 'A programming language', 'An operating system'], answer: 'Malicious software' },
        { question: 'What is the internet?', options: ['A single computer', 'A network of connected computers', 'A software program', 'A type of monitor'], answer: 'A network of connected computers' }
    ];
    
    const selected = questions[Math.floor(Math.random() * questions.length)];
    return {
        question: selected.question,
        options: shuffleArray([...selected.options]),
        answer: selected.answer
    };
}

// Main function to generate quiz
function generateQuiz(subject, numQuestions = 5) {
    const quizContainer = document.getElementById('quiz');
    const subjectTitle = document.getElementById('subject-title');
    const quizTitle = document.getElementById('quizTitle');
    
    if (!quizContainer) {
        console.error('Quiz container not found');
        return;
    }
    
    // Get quiz settings
    const quizType = getQuizType();
    const timerMinutes = parseInt(getTimer());
    
    // Set subject title
    if (subjectTitle) {
        subjectTitle.textContent = getSubjectName(subject);
    }
    if (quizTitle) {
        const typeLabel = quizType === 'pastpaper' ? 'Past Paper' : 'Practice';
        quizTitle.textContent = getSubjectName(subject) + ' ' + typeLabel;
    }
    
    // Set page title
    const pageTitle = document.getElementById('page-title');
    if (pageTitle) {
        const typeLabel = quizType === 'pastpaper' ? 'Past Paper' : 'Practice';
        pageTitle.textContent = getSubjectName(subject) + ' ' + typeLabel;
    }
    
    // Start timer if set
    if (timerMinutes > 0) {
        startTimer(timerMinutes);
    }
    
    // Show loading message
    quizContainer.innerHTML = '<div class="quiz-loading"><i class="fas fa-spinner fa-spin"></i><p>Loading questions...</p></div>';
    
    // For now, load from JSON (pastpaper will use different logic in future)
    fetch(`../questions/${subject}.json`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load questions');
            }
            return response.json();
        })
        .then(data => {
            const allQuestions = data.questions || [];
            const shuffled = shuffleArray([...allQuestions]);
            const selectedQuestions = shuffled.slice(0, numQuestions);
            
            initializeQuiz(selectedQuestions);
        })
        .catch(error => {
            console.warn('Could not load JSON questions, using hardcoded questions:', error);
            loadHardcodedQuestions(subject, numQuestions);
        });
}

// Initialize quiz with questions
function initializeQuiz(quizQuestions) {
    questions = quizQuestions;
    currentQuestion = 0;
    answers = new Array(questions.length).fill(null);
    
    renderQuestion();
    setupNavigation();
}

// Render one question at a time
function renderQuestion() {
    const quiz = document.getElementById('quiz');
    const q = questions[currentQuestion];
    
    if (!q) return;
    
    const optionLetters = ['A', 'B', 'C', 'D', 'E'];
    
    quiz.innerHTML = `
        <div class="question-card">
            <div class="question-number">Question ${currentQuestion + 1} of ${questions.length}</div>
            <div class="question-text">${q.question}</div>
            ${q.options.map((opt, i) => `
                <div class="option ${answers[currentQuestion] === i ? 'selected' : ''}" onclick="selectOption(${i})">
                    <span class="option-letter">${optionLetters[i] || String.fromCharCode(65 + i)}</span>
                    ${opt}
                </div>
            `).join('')}
        </div>
    `;
    
    updateProgress();
    updateButtons();
}

// Select an option
function selectOption(index) {
    answers[currentQuestion] = index;
    renderQuestion();
}

// Update progress bar
function updateProgress() {
    const percent = ((currentQuestion + 1) / questions.length) * 100;
    document.getElementById('progressBar').style.width = percent + '%';
    document.getElementById('questionCounter').innerText = `Question ${currentQuestion + 1} of ${questions.length}`;
}

// Update navigation buttons
function updateButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    prevBtn.disabled = currentQuestion === 0;
    
    if (currentQuestion === questions.length - 1) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'inline-block';
    } else {
        nextBtn.style.display = 'inline-block';
        submitBtn.style.display = 'none';
    }
}

// Setup navigation event listeners
function setupNavigation() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    prevBtn.onclick = function() {
        if (currentQuestion > 0) {
            currentQuestion--;
            renderQuestion();
        }
    };
    
    nextBtn.onclick = function() {
        if (currentQuestion < questions.length - 1) {
            currentQuestion++;
            renderQuestion();
        }
    };
    
    submitBtn.onclick = function() {
        calculateScore();
    };
}

// Load hardcoded questions (fallback)
function loadHardcodedQuestions(subject, numQuestions) {
    const quizQuestions = [];
    
    for (let i = 0; i < numQuestions; i++) {
        let q;
        
        switch (subject) {
            case 'math':
                q = generateMathQuestion();
                break;
            case 'english':
                q = generateEnglishQuestion();
                break;
            case 'biology':
            case 'chemistry':
            case 'physics':
                q = generateScienceQuestion(subject);
                break;
            case 'social':
                q = generateSocialQuestion();
                break;
            case 'history':
                q = generateHistoryQuestion();
                break;
            case 'geography':
                q = generateGeographyQuestion();
                break;
            case 'spanish':
                q = generateSpanishQuestion();
                break;
            case 'business':
                q = generateBusinessQuestion();
                break;
            case 'accounts':
                q = generateAccountsQuestion();
                break;
            case 'it':
                q = generateITQuestion();
                break;
            default:
                q = generateMathQuestion();
        }
        
        quizQuestions.push(q);
    }
    
    initializeQuiz(quizQuestions);
}

// Calculate score
function calculateScore() {
    // Stop timer if running
    stopTimer();
    
    let score = 0;
    let answered = 0;
    
    questions.forEach((q, i) => {
        if (answers[i] !== null && answers[i] !== undefined) {
            answered++;
            if (q.options[answers[i]] === q.answer) {
                score++;
            }
        }
    });
    
    const resultDiv = document.getElementById('result');
    
    if (answered < questions.length) {
        if (resultDiv) {
            resultDiv.innerHTML = `
                <div class="quiz-result">
                    <div class="result-message" style="background: #fff3cd; padding: 20px; border-radius: 10px; border: 1px solid #ffeeba;">
                        <p>Please answer all questions before submitting!</p>
                        <p>You answered ${answered} out of ${questions.length} questions.</p>
                    </div>
                </div>
            `;
        }
        return;
    }
    
    const percentage = (score / questions.length) * 100;
    let message, emoji;
    
    if (percentage >= 80) {
        message = 'Excellent! You\'re doing great!';
        emoji = '🎉';
    } else if (percentage >= 60) {
        message = 'Good job! Keep practicing!';
        emoji = '👍';
    } else if (percentage >= 40) {
        message = 'Not bad! Review the material and try again!';
        emoji = '📚';
    } else {
        message = 'Keep studying! You\'ll get there!';
        emoji = '💪';
    }
    
    const quiz = document.getElementById('quiz');
    if (quiz) {
        quiz.innerHTML = `
            <div class="question-card" style="text-align: center;">
                <div class="result-emoji" style="font-size: 60px; margin-bottom: 15px;">${emoji}</div>
                <h2 style="color: #003366; margin-bottom: 10px;">Your Score</h2>
                <div class="result-score" style="font-size: 48px; font-weight: 800; color: #003366; margin-bottom: 10px;">${score} / ${questions.length}</div>
                <div class="result-percentage" style="font-size: 24px; color: #ff6600; font-weight: 600; margin-bottom: 20px;">${percentage}%</div>
                <div class="result-message" style="font-size: 18px; color: #64748b; margin-bottom: 30px;">${message}</div>
                <div class="result-actions" style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
                    <button class="quiz-btn" onclick="retryQuiz()">Try Again</button>
                    <a href="index.html" class="quiz-btn secondary" style="display: inline-block; padding: 12px 24px; border-radius: 8px; background: #e8eef3; color: #1e293b; text-decoration: none; font-size: 16px; font-weight: 500;">Back to Subjects</a>
                </div>
            </div>
        `;
    }
    
    const quizNav = document.querySelector('.quiz-nav');
    if (quizNav) {
        quizNav.style.display = 'none';
    }
    
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
        progressBar.style.display = 'none';
    }
}

// Retry quiz
function retryQuiz() {
    const subject = getSubject();
    const timerMinutes = parseInt(getTimer());
    
    currentQuestion = 0;
    answers = [];
    
    const quizNav = document.querySelector('.quiz-nav');
    if (quizNav) {
        quizNav.style.display = 'flex';
    }
    
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
        progressBar.style.display = 'block';
    }
    
    const resultDiv = document.getElementById('result');
    if (resultDiv) {
        resultDiv.innerHTML = '';
    }
    
    // Restart timer if it was set
    if (timerMinutes > 0) {
        startTimer(timerMinutes);
    }
    
    generateQuiz(subject, 5);
}

// Run on page load
document.addEventListener('DOMContentLoaded', async () => {
  // Dynamic back link handling
  const backLink = document.getElementById('backLink');
  const referrer = document.referrer;
  if (backLink) {
    if (referrer.includes('community')) {
      backLink.href = '../community-quizzes.html';
      backLink.textContent = '← Back to Community';
    } else {
      backLink.href = '../dashboard.html';
      backLink.textContent = '← Back to Dashboard';
    }
  }

  if (typeof updateAccountBtn === 'function') await updateAccountBtn();

  const isCustom = await loadCustomQuiz();

  if (isCustom) {
    if (questions.length > 0) {
      currentQuestion = 0;
      answers = new Array(questions.length).fill(null);

      // Make sure nav buttons exist before setting up
      const quizDiv = document.getElementById('quiz');
      const prevBtn = document.getElementById('prevBtn');
      const nextBtn = document.getElementById('nextBtn');
      const submitBtn = document.getElementById('submitBtn');

      if (quizDiv && prevBtn && nextBtn && submitBtn) {
        renderQuestion();
        setupNavigation();
      } else {
        console.error('Quiz DOM elements not found');
      }
    } else {
      document.getElementById('quiz').innerHTML =
        '<p style="text-align:center;color:#94a3b8;padding:2rem;">No questions found in this quiz.</p>';
    }
  } else {
    const subject = getSubject();
    generateQuiz(subject, 5);
  }
});

// Helper function to fetch image as base64
async function getImageBase64(url) {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(blob);
  });
}

// Export quiz as Word document
async function exportQuizAsWord() {
  if (!currentQuiz) { alert('No quiz loaded.'); return; }

  // Try loading docx with proper waiting
  if (!window.docx) {
    try {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/docx@7.8.2/build/index.umd.min.js';
        s.onload = () => {
          console.log('docx loaded:', typeof window.docx);
          resolve();
        };
        s.onerror = reject;
        document.head.appendChild(s);
      });
    } catch(e) {
      console.error('CDN 1 failed, trying backup...');
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://unpkg.com/docx@7.8.2/build/index.umd.js';
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }
  }

  if (!window.docx) {
    alert('Could not load Word export library. Check your internet connection.');
    return;
  }

  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle, Footer, Header } = window.docx;

  const children = [];

  children.push(new Paragraph({
    text: currentQuiz.title || 'Quiz',
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 }
  }));

  children.push(new Paragraph({
    children: [new TextRun({
      text: `Subject: ${currentQuiz.subject || ''}   |   Questions: ${currentQuiz.questions?.length || 0}`,
      color: '666666', size: 22
    })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 }
  }));

  (currentQuiz.questions || []).forEach((q, i) => {
    const questionText = q.text || q.question || '';
    const options = q.choices || q.options || [];
    const correct = q.answer || q.correct || '';
    const optionLabels = ['A','B','C','D'];

    children.push(new Paragraph({
      children: [new TextRun({ text: `${i+1}. ${questionText}`, bold: true, size: 24 })],
      spacing: { before: 300, after: 120 }
    }));

    options.forEach((opt, j) => {
      const optText = typeof opt === 'string' ? opt : opt.text || '';
      const isCorrect = optText === correct || optionLabels[j] === correct;
      children.push(new Paragraph({
        children: [new TextRun({
          text: `   ${optionLabels[j]}. ${optText}`,
          color: isCorrect ? '059669' : '374151',
          bold: isCorrect, size: 22
        })],
        spacing: { after: 80 }
      }));
    });

    children.push(new Paragraph({
      children: [new TextRun({ text: `Answer: ${correct}`, color: '059669', bold: true, size: 20, italics: true })],
      spacing: { after: 100 }
    }));

    children.push(new Paragraph({
      border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: 'e2e8f0' } },
      spacing: { after: 200 }
    }));
  });

  const doc = new Document({
    sections: [{
      properties: {},
      children,
      headers: {
        default: new Header({
          children: [new Paragraph({
            children: [new TextRun({ text: 'STUDENTBASE', color: 'eeeeee', size: 80, bold: true })],
            alignment: AlignmentType.CENTER
          })]
        })
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            children: [new TextRun({ text: 'Generated by StudentBase · studentbase.pages.dev', color: 'c0c0c0', size: 16, italics: true })],
            alignment: AlignmentType.CENTER
          })]
        })
      }
    }]
  });

  Packer.toBlob(doc).then(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(currentQuiz.title || 'quiz').replace(/\s+/g, '_')}.docx`;
    a.click();
    URL.revokeObjectURL(url);
  });
}

function exportAsText() {
  if (!currentQuiz) return;
  let text = `${currentQuiz.title}\n`;
  text += `Subject: ${currentQuiz.subject} | Questions: ${currentQuiz.questions?.length || 0}\n`;
  text += '='.repeat(50) + '\n\n';

  (currentQuiz.questions || []).forEach((q, i) => {
    const questionText = q.text || q.question || '';
    const options = q.choices || q.options || [];
    const correct = q.answer || q.correct || '';
    const labels = ['A','B','C','D'];

    text += `${i+1}. ${questionText}\n`;
    options.forEach((opt, j) => {
      const optText = typeof opt === 'string' ? opt : opt.text || '';
      text += `   ${labels[j]}. ${optText}\n`;
    });
    text += `   Answer: ${correct}\n\n`;
  });

  text += '\nGenerated by StudentBase · studentbase.pages.dev';

  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(currentQuiz.title || 'quiz').replace(/\s+/g, '_')}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

function toggleExportMenu() {
  const menu = document.getElementById('exportMenu');
  const btn = document.getElementById('exportDocxBtn');
  if (!menu) return;
  const isOpen = menu.style.display === 'block';
  menu.style.display = isOpen ? 'none' : 'block';
  if (btn) btn.style.display = 'inline-flex';
}
document.addEventListener('click', (e) => {
  const wrapper = document.getElementById('exportWrapper');
  if (wrapper && !wrapper.contains(e.target)) {
    const menu = document.getElementById('exportMenu');
    if (menu) menu.style.display = 'none';
  }
});
window.toggleExportMenu = toggleExportMenu;
window.exportQuizAsWord = exportQuizAsWord;
window.exportAsText = exportAsText;
