import {
    auth,
    db,
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    serverTimestamp
} from './firebase.js';

// DOM Elements
const companionTools = document.querySelectorAll('.companion-tool');
const companionToolArea = document.getElementById('companion-tool-area');
const companionToolTitle = document.getElementById('companion-tool-title');
const companionToolContent = document.getElementById('companion-tool-content');
const closeCompanionTool = document.getElementById('close-companion-tool');

// Tool configurations
const tools = {
    assignment: {
        title: 'Assignment Helper',
        icon: 'fas fa-file-alt',
        color: 'from-green-500 to-green-600'
    },
    writer: {
        title: 'Content Writer',
        icon: 'fas fa-pen',
        color: 'from-blue-500 to-blue-600'
    },
    explainer: {
        title: 'Explainer',
        icon: 'fas fa-lightbulb',
        color: 'from-yellow-500 to-yellow-600'
    },
    adaptive: {
        title: 'Adaptive Learning',
        icon: 'fas fa-chart-line',
        color: 'from-purple-500 to-purple-600'
    },
    reference: {
        title: 'Subject Reference',
        icon: 'fas fa-book',
        color: 'from-red-500 to-red-600'
    }
};

// GES Curriculum subjects
const GES_SUBJECTS = [
    'Mathematics',
    'English Language',
    'Integrated Science',
    'Social Studies',
    'Computing',
    'French',
    'Ghanaian Language',
    'Creative Arts',
    'Religious & Moral Education',
    'Physical Education'
];

// Open tool
companionTools.forEach(button => {
    button.addEventListener('click', () => {
        const toolType = button.dataset.tool;
        openTool(toolType);
    });
});

// Close tool
closeCompanionTool?.addEventListener('click', () => {
    companionToolArea.classList.add('hidden');
});

// Open tool function
function openTool(toolType) {
    const tool = tools[toolType];
    companionToolTitle.textContent = tool.title;
    companionToolArea.classList.remove('hidden');

    // Render tool content
    switch (toolType) {
        case 'assignment':
            renderAssignmentHelper();
            break;
        case 'writer':
            renderContentWriter();
            break;
        case 'explainer':
            renderExplainer();
            break;
        case 'adaptive':
            renderAdaptiveLearning();
            break;
        case 'reference':
            renderSubjectReference();
            break;
    }
}

// Assignment Helper
function renderAssignmentHelper() {
    companionToolContent.innerHTML = `
        <form id="assignment-form" class="space-y-4">
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Subject</label>
                <select id="assignment-subject" required
                    class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition">
                    <option value="">Select a subject</option>
                    ${GES_SUBJECTS.map(subject => `<option value="${subject}">${subject}</option>`).join('')}
                </select>
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Assignment Topic</label>
                <input type="text" id="assignment-topic" required
                    class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                    placeholder="e.g., Photosynthesis, Quadratic Equations">
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">What do you need help with?</label>
                <textarea id="assignment-description" required rows="4"
                    class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                    placeholder="Describe what you need help with..."></textarea>
            </div>
            <button type="submit"
                class="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 rounded-lg font-semibold hover:opacity-90 transition">
                <i class="fas fa-magic mr-2"></i> Get Help
            </button>
        </form>
        <div id="assignment-result" class="mt-6 hidden"></div>
    `;

    document.getElementById('assignment-form').addEventListener('submit', handleAssignmentSubmit);
}

// Content Writer
function renderContentWriter() {
    companionToolContent.innerHTML = `
        <form id="writer-form" class="space-y-4">
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Content Type</label>
                <select id="writer-type" required
                    class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition">
                    <option value="notes">Study Notes</option>
                    <option value="essay">Essay</option>
                    <option value="summary">Summary</option>
                    <option value="report">Report</option>
                </select>
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Topic</label>
                <input type="text" id="writer-topic" required
                    class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Enter your topic">
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Key Points (optional)</label>
                <textarea id="writer-points" rows="3"
                    class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Enter key points to include (one per line)"></textarea>
            </div>
            <button type="submit"
                class="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-lg font-semibold hover:opacity-90 transition">
                <i class="fas fa-pen-fancy mr-2"></i> Generate Content
            </button>
        </form>
        <div id="writer-result" class="mt-6 hidden"></div>
    `;

    document.getElementById('writer-form').addEventListener('submit', handleWriterSubmit);
}

// Explainer
function renderExplainer() {
    companionToolContent.innerHTML = `
        <form id="explainer-form" class="space-y-4">
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Subject</label>
                <select id="explainer-subject" required
                    class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition">
                    <option value="">Select a subject</option>
                    ${GES_SUBJECTS.map(subject => `<option value="${subject}">${subject}</option>`).join('')}
                </select>
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Concept to Explain</label>
                <input type="text" id="explainer-concept" required
                    class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition"
                    placeholder="e.g., How does gravity work?">
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Detail Level</label>
                <select id="explainer-level" required
                    class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition">
                    <option value="simple">Simple (Primary School)</option>
                    <option value="intermediate">Intermediate (JHS)</option>
                    <option value="advanced">Advanced (SHS)</option>
                </select>
            </div>
            <button type="submit"
                class="w-full bg-gradient-to-r from-yellow-600 to-yellow-700 text-white py-3 rounded-lg font-semibold hover:opacity-90 transition">
                <i class="fas fa-question-circle mr-2"></i> Explain
            </button>
        </form>
        <div id="explainer-result" class="mt-6 hidden"></div>
    `;

    document.getElementById('explainer-form').addEventListener('submit', handleExplainerSubmit);
}

// Adaptive Learning
function renderAdaptiveLearning() {
    companionToolContent.innerHTML = `
        <div class="space-y-6">
            <div class="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
                <h4 class="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                    <i class="fas fa-info-circle mr-2"></i> Your Learning Path
                </h4>
                <p class="text-sm text-blue-700 dark:text-blue-300">
                    Track your progress and get personalized recommendations based on your performance.
                </p>
            </div>

            <div class="grid md:grid-cols-2 gap-4">
                <div class="bg-white dark:bg-gray-700 p-4 rounded-lg border-2 border-gray-200 dark:border-gray-600">
                    <h5 class="font-semibold text-gray-800 dark:text-white mb-2">Subjects Mastered</h5>
                    <div class="text-3xl font-bold text-purple-600">0</div>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">Keep learning!</p>
                </div>

                <div class="bg-white dark:bg-gray-700 p-4 rounded-lg border-2 border-gray-200 dark:border-gray-600">
                    <h5 class="font-semibold text-gray-800 dark:text-white mb-2">Study Hours</h5>
                    <div class="text-3xl font-bold text-purple-600">0</div>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">This week</p>
                </div>
            </div>

            <div>
                <h4 class="font-semibold text-gray-800 dark:text-white mb-3">Recommended Topics</h4>
                <div class="space-y-2">
                    ${GES_SUBJECTS.slice(0, 5).map(subject => `
                        <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg flex items-center justify-between">
                            <span class="text-gray-800 dark:text-white">${subject}</span>
                            <button class="text-purple-600 dark:text-purple-400 hover:underline text-sm">
                                Start Learning →
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

// Subject Reference
function renderSubjectReference() {
    companionToolContent.innerHTML = `
        <div class="space-y-4">
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Subject</label>
                <select id="reference-subject"
                    class="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent transition">
                    <option value="">Choose a subject...</option>
                    ${GES_SUBJECTS.map(subject => `<option value="${subject}">${subject}</option>`).join('')}
                </select>
            </div>
            <div id="reference-content" class="mt-6"></div>
        </div>
    `;

    document.getElementById('reference-subject').addEventListener('change', (e) => {
        handleReferenceChange(e.target.value);
    });
}

// Form Handlers
async function handleAssignmentSubmit(e) {
    e.preventDefault();

    const subject = document.getElementById('assignment-subject').value;
    const topic = document.getElementById('assignment-topic').value;
    const description = document.getElementById('assignment-description').value;

    const resultDiv = document.getElementById('assignment-result');
    resultDiv.innerHTML = `
        <div class="bg-green-50 dark:bg-green-900 p-4 rounded-lg">
            <div class="animate-pulse">Generating assignment help...</div>
        </div>
    `;
    resultDiv.classList.remove('hidden');

    // Simulate AI response (replace with actual AI API call)
    setTimeout(() => {
        resultDiv.innerHTML = `
            <div class="bg-white dark:bg-gray-700 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
                <h4 class="font-semibold text-gray-800 dark:text-white mb-4">Assignment Help: ${topic}</h4>
                <div class="space-y-3 text-gray-700 dark:text-gray-300">
                    <p><strong>Subject:</strong> ${subject}</p>
                    <div>
                        <strong>Suggested Outline:</strong>
                        <ol class="list-decimal ml-5 mt-2 space-y-1">
                            <li>Introduction to ${topic}</li>
                            <li>Main concepts and definitions</li>
                            <li>Detailed explanation with examples</li>
                            <li>Practical applications</li>
                            <li>Conclusion and summary</li>
                        </ol>
                    </div>
                    <div>
                        <strong>Key Points to Cover:</strong>
                        <ul class="list-disc ml-5 mt-2 space-y-1">
                            <li>Start with a clear definition</li>
                            <li>Use real-world examples from Ghana</li>
                            <li>Include diagrams or illustrations if applicable</li>
                            <li>Cite GES-approved textbooks</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;
    }, 2000);
}

async function handleWriterSubmit(e) {
    e.preventDefault();

    const type = document.getElementById('writer-type').value;
    const topic = document.getElementById('writer-topic').value;
    const points = document.getElementById('writer-points').value;

    const resultDiv = document.getElementById('writer-result');
    resultDiv.innerHTML = `
        <div class="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
            <div class="animate-pulse">Generating content...</div>
        </div>
    `;
    resultDiv.classList.remove('hidden');

    // Simulate AI response
    setTimeout(() => {
        resultDiv.innerHTML = `
            <div class="bg-white dark:bg-gray-700 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
                <div class="flex items-center justify-between mb-4">
                    <h4 class="font-semibold text-gray-800 dark:text-white">Generated ${type}</h4>
                    <button onclick="copyContent()" class="text-blue-600 hover:text-blue-700 text-sm">
                        <i class="fas fa-copy mr-1"></i> Copy
                    </button>
                </div>
                <div id="generated-content" class="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
                    <h3>${topic}</h3>
                    <p>This is a sample generated content for <strong>${topic}</strong>.
                    In a production environment, this would be generated by an AI model configured in the bot.js file.</p>
                    <p>The content would be tailored to the Ghana Education Service curriculum and include relevant examples and explanations.</p>
                    ${points ? `<p><strong>Key points covered:</strong></p><p>${points}</p>` : ''}
                </div>
            </div>
        `;
    }, 2000);
}

async function handleExplainerSubmit(e) {
    e.preventDefault();

    const subject = document.getElementById('explainer-subject').value;
    const concept = document.getElementById('explainer-concept').value;
    const level = document.getElementById('explainer-level').value;

    const resultDiv = document.getElementById('explainer-result');
    resultDiv.innerHTML = `
        <div class="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg">
            <div class="animate-pulse">Preparing explanation...</div>
        </div>
    `;
    resultDiv.classList.remove('hidden');

    // Simulate AI response
    setTimeout(() => {
        resultDiv.innerHTML = `
            <div class="bg-white dark:bg-gray-700 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
                <h4 class="font-semibold text-gray-800 dark:text-white mb-4">${concept}</h4>
                <div class="space-y-3 text-gray-700 dark:text-gray-300">
                    <p><strong>Subject:</strong> ${subject}</p>
                    <p><strong>Level:</strong> ${level}</p>
                    <div class="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg mt-4">
                        <p class="font-semibold mb-2">📚 Explanation:</p>
                        <p>This is where a detailed, level-appropriate explanation of "${concept}" would appear.
                        The explanation would be generated by an AI model and tailored to the selected education level
                        and aligned with the GES curriculum.</p>
                    </div>
                    <div class="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg mt-4">
                        <p class="font-semibold mb-2">💡 Example:</p>
                        <p>Real-world examples relevant to Ghanaian students would be included here.</p>
                    </div>
                </div>
            </div>
        `;
    }, 2000);
}

function handleReferenceChange(subject) {
    const contentDiv = document.getElementById('reference-content');

    if (!subject) {
        contentDiv.innerHTML = '';
        return;
    }

    // Sample reference data for each subject
    const referenceData = {
        'Mathematics': {
            topics: ['Algebra', 'Geometry', 'Statistics', 'Trigonometry', 'Calculus'],
            description: 'Core mathematical concepts for GES curriculum'
        },
        'English Language': {
            topics: ['Grammar', 'Comprehension', 'Essay Writing', 'Literature', 'Vocabulary'],
            description: 'English language skills and literature'
        },
        'Integrated Science': {
            topics: ['Biology', 'Chemistry', 'Physics', 'Environmental Science'],
            description: 'Scientific principles and applications'
        },
        'Social Studies': {
            topics: ['History of Ghana', 'Geography', 'Civics', 'Economics', 'Government'],
            description: 'Social sciences and Ghanaian studies'
        }
    };

    const data = referenceData[subject] || {
        topics: ['General Overview', 'Key Concepts', 'Study Tips'],
        description: 'Subject reference materials'
    };

    contentDiv.innerHTML = `
        <div class="bg-white dark:bg-gray-700 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
            <h4 class="font-semibold text-gray-800 dark:text-white mb-2">${subject}</h4>
            <p class="text-gray-600 dark:text-gray-400 mb-4">${data.description}</p>
            <div>
                <h5 class="font-semibold text-gray-800 dark:text-white mb-3">Topics:</h5>
                <div class="grid gap-2">
                    ${data.topics.map(topic => `
                        <div class="bg-gray-50 dark:bg-gray-600 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-500 transition cursor-pointer">
                            <i class="fas fa-book-open mr-2 text-red-600"></i>
                            ${topic}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

// Copy content function
window.copyContent = function() {
    const content = document.getElementById('generated-content')?.innerText;
    if (content) {
        navigator.clipboard.writeText(content).then(() => {
            alert('Content copied to clipboard!');
        });
    }
};

// Export for testing
export { renderAssignmentHelper, renderContentWriter, renderExplainer };
