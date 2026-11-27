
let selectedLanguage = "";

const API_URL = window.location.port === "5500"
    ? "http://127.0.0.1:8000"
    : "";
    
const messages = {
    English: {
        welcome: "Welcome! You can now book your doctor appointment.",
        listening: "Voice assistant is ready. Please tell me your name.",
        unsupported: "Voice recognition is not supported in this browser. Please use Chrome."
    },
    ಕನ್ನಡ: {
        welcome: "ಸ್ವಾಗತ! ಈಗ ನೀವು ವೈದ್ಯರ ಅಪಾಯಿಂಟ್ಮೆಂಟ್ ಬುಕ್ ಮಾಡಬಹುದು.",
        listening: "ಧ್ವನಿ ಸಹಾಯಕ ಸಿದ್ಧವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ಹೇಳಿ.",
        unsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು Chrome ಬಳಸಿ."
    },
    हिन्दी: {
        welcome: "स्वागत है! अब आप डॉक्टर का अपॉइंटमेंट बुक कर सकते हैं।",
        listening: "वॉइस असिस्टेंट तैयार है। कृपया अपना नाम बताएं।",
        unsupported: "इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है। कृपया Chrome का उपयोग करें।"
    }
};

const languageCodes = {
    English: "en-IN",
    ಕನ್ನಡ: "kn-IN",
    हिन्दी: "hi-IN"
};

// Language selection
function selectLanguage(language) {
    selectedLanguage = language;

    document.getElementById("language-message").textContent =
        messages[language].welcome;

    document.getElementById("voice-message").textContent = "";

    speak(messages[language].welcome);
}

// Text-to-speech
function speak(message, onEnd) {
    if (!("speechSynthesis" in window)) {
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = languageCodes[selectedLanguage] || "en-IN";

    if (onEnd) {
        speech.onend = onEnd;
    }

    window.speechSynthesis.speak(speech);
}

// Voice assistant
function startAssistant() {
    if (!selectedLanguage) {
        document.getElementById("voice-message").textContent =
            "Please select a language first.";
        return;
    }

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        document.getElementById("voice-message").textContent =
            messages[selectedLanguage].unsupported;
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = languageCodes[selectedLanguage];
    recognition.interimResults = false;
    recognition.continuous = false;

    let currentStep = "name";

    recognition.onstart = function() {
        document.getElementById("voice-message").textContent =
            "Listening... Please speak now.";
    };

    recognition.onresult = function(event) {
        const spokenText =
            event.results[0][0].transcript.trim();

        if (currentStep === "name") {
            const patientName = spokenText;

            document.getElementById("patient-name").value =
                patientName;

            document.getElementById("voice-message").textContent =
                "Your name: " + patientName;

            currentStep = "age";

            recognition.stop();

            speak(
                "Thank you. Please tell me your age.",
                function() {
                    recognition.start();
                }
            );

        } else if (currentStep === "age") {
            const patientAge = parseInt(spokenText, 10);

            if (
                !Number.isNaN(patientAge) &&
                patientAge >= 1 &&
                patientAge <= 120
            ) {
                document.getElementById("patient-age").value =
                    patientAge;

                document.getElementById("voice-message").textContent =
                    "Age captured: " + patientAge;

                currentStep = "department";

                recognition.stop();

                speak(
                    "Thank you. Please select your preferred department from the list."
                );

            } else {
                document.getElementById("voice-message").textContent =
                    "Please say a valid age between 1 and 120.";

                recognition.stop();

                speak(
                    "Please say your age again.",
                    function() {
                        recognition.start();
                    }
                );
            }
        }
    };

    recognition.onerror = function(event) {
        document.getElementById("voice-message").textContent =
            "Microphone error: " + event.error;
    };

    const welcomeMessage =
        selectedLanguage === "English"
            ? "Welcome to Sehat Vaani. Please tell me your name."
            : selectedLanguage === "ಕನ್ನಡ"
            ? "ಸ್ವಾಗತ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ಹೇಳಿ."
            : "स्वागत है। कृपया अपना नाम बताइए।";

    document.getElementById("voice-message").textContent =
        "Please say your name.";

    speak(welcomeMessage, function() {
        recognition.start();
    });
}

// Load hospitals and departments
async function loadBookingOptions() {
    try {
        const [hospitalResponse, departmentResponse] =
            await Promise.all([
                fetch(`${API_URL}/hospitals`),
                fetch(`${API_URL}/departments`)
            ]);

        if (!hospitalResponse.ok || !departmentResponse.ok) {
            throw new Error("Unable to load options");
        }

        const hospitals = await hospitalResponse.json();
        const departments = await departmentResponse.json();

        const hospitalSelect =
            document.getElementById("hospital");

        const departmentSelect =
            document.getElementById("department");

        hospitals.forEach(hospital => {
            const option = document.createElement("option");
            option.value = hospital.name;
            option.textContent = hospital.name;
            hospitalSelect.appendChild(option);
        });

        departments.forEach(department => {
            const option = document.createElement("option");
            option.value = department;
            option.textContent = department;
            departmentSelect.appendChild(option);
        });

    } catch (error) {
        document.getElementById("booking-message").textContent =
            "Unable to load hospital information. Please try again.";
    }
}

// Submit appointment
document.getElementById("booking-form").addEventListener(
    "submit",
    async function(event) {
        event.preventDefault();

        const appointment = {
            patient_name: document.getElementById("patient-name").value.trim(),
            age: Number(document.getElementById("patient-age").value),
            department: document.getElementById("department").value,
            hospital: document.getElementById("hospital").value,
            appointment_date: document.getElementById("appointment-date").value
        };

        const message =
            document.getElementById("booking-message");

        message.textContent =
            "Processing your appointment...";

        try {
            const response = await fetch(`${API_URL}/book`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(appointment)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error("Booking failed");
            }

            message.textContent =
                `Demo booking confirmed! Booking ID: ${result.booking_id}`;

            document.getElementById("booking-form").reset();

        } catch (error) {
            message.textContent =
                "Booking failed. Please check your connection and try again.";
        }
    }
);

// Load options when page opens
loadBookingOptions();
