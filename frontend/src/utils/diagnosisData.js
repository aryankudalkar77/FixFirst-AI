
const diagnosisRules = {
    laptop: [
        {
            issue: "slow_performance",
            keywords: ["slow", "lag", "hang", "freezing", "performance"],
            questions: [
                {
                    question: "When does your laptop become slow?",
                    options: [
                        "Immediately after startup",
                        "After using it for some time",
                        "While opening applications",
                        "All the time"
                    ]
                },
                {
                    question: "How much storage space is available?",
                    options: [
                        "Less than 10%",
                        "10% - 30%",
                        "More than 30%",
                        "I don't know"
                    ]
                }
            ]
        },
        {
            issue: "overheating",
            keywords: ["hot", "heat", "overheating", "temperature", "fan"],
            questions: [
                {
                    question: "When does your laptop become hot?",
                    options: [
                        "During normal usage",
                        "While gaming or heavy tasks",
                        "Immediately after startup",
                        "All the time"
                    ]
                },
                {
                    question: "Is the laptop fan making unusual noise?",
                    options: [
                        "Yes",
                        "No",
                        "Sometimes"
                    ]
                }
            ]
        },
        {
            issue: "startup_problem",
            keywords: ["start", "boot", "power", "turn on", "startup"],
            questions: [
                {
                    question: "What happens when you press the power button?",
                    options: [
                        "Nothing happens",
                        "Power light turns on but screen stays blank",
                        "Laptop starts but gets stuck",
                        "It repeatedly restarts"
                    ]
                }
            ]
        }
    ],

    smartphone: [
        {
            issue: "battery_drain",
            keywords: ["battery", "drain", "discharge"],
            questions: [
                {
                    question: "How quickly does your battery drain?",
                    options: [
                        "Within a few hours",
                        "Within half a day",
                        "Only during heavy usage",
                        "Suddenly drops in percentage"
                    ]
                },
                {
                    question: "Does your phone heat up during normal usage?",
                    options: [
                        "Yes",
                        "No",
                        "Sometimes"
                    ]
                }
            ]
        },
        {
            issue: "charging_problem",
            keywords: ["charge", "charger", "charging port", "plug", "charging"],
            questions: [
                {
                    question: "What happens when you connect the charger?",
                    options: [
                        "No charging indication",
                        "Charging is very slow",
                        "Charging starts and stops",
                        "Phone charges normally sometimes"
                    ]
                }
            ]
        },
        {
            issue: "connectivity_problem",
            keywords: ["network", "signal", "internet", "wifi", "wi-fi"],
            questions: [
                {
                    question: "What connectivity issue are you experiencing?",
                    options: [
                        "No mobile network signal",
                        "Wi-Fi keeps disconnecting",
                        "Internet is very slow",
                        "Cannot connect to a network"
                    ]
                }
            ]
        }
    ],

    network: [
        {
            issue: "slow_internet",
            keywords: ["slow", "speed", "internet", "buffering"],
            questions: [
                {
                    question: "Is the internet slow on all connected devices?",
                    options: [
                        "Yes",
                        "No, only one device",
                        "I haven't checked"
                    ]
                },
                {
                    question: "When do you experience slow internet?",
                    options: [
                        "All the time",
                        "During specific hours",
                        "While streaming or downloading",
                        "Randomly"
                    ]
                }
            ]
        },
        {
            issue: "connection_drops",
            keywords: ["disconnect", "disconnected", "dropping", "unstable"],
            questions: [
                {
                    question: "How frequently does your connection disconnect?",
                    options: [
                        "Every few minutes",
                        "Several times a day",
                        "Occasionally",
                        "Only on one device"
                    ]
                }
            ]
        }
    ]
};

export const identifyIssue = (device, problem) => {
    const normalizedProblem = problem.toLowerCase();

    const rules = diagnosisRules[device] || [];

    const matchedRule = rules.find((rule) =>
        rule.keywords.some((keyword) =>
            normalizedProblem.includes(keyword)
        )
    );

    return matchedRule || null;
};


export const generateDiagnosisResult = (issue, answers) => {
    switch (issue) {
        case "slow_performance": {
            const timing = answers[0];
            const storage = answers[1];

            const possibleCauses = [];
            const recommendations = [];

            if (timing === "Immediately after startup") {
                possibleCauses.push("Too many startup applications");
                recommendations.push(
                    "Disable unnecessary startup applications."
                );
            }

            if (timing === "After using it for some time") {
                possibleCauses.push("Background processes consuming system resources");
                recommendations.push(
                    "Check Task Manager for applications using high CPU or memory."
                );
            }

            if (timing === "While opening applications") {
                possibleCauses.push("Applications taking longer to load");
                recommendations.push(
                    "Close unnecessary applications and check available system resources."
                );
            }

            if (timing === "All the time") {
                possibleCauses.push("General system performance bottleneck");
                recommendations.push(
                    "Restart your laptop and check CPU, memory and disk usage."
                );
            }

            if (storage === "Less than 10%") {
                possibleCauses.push("Insufficient available storage space");
                recommendations.push(
                    "Free up disk space by removing unnecessary files and applications."
                );
            }

            if (storage === "10% - 30%") {
                possibleCauses.push("Limited available storage space");
                recommendations.push(
                    "Review large files and remove unnecessary data."
                );
            }

            if (possibleCauses.length === 0) {
                possibleCauses.push("The available answers are insufficient to narrow down the cause.");
                recommendations.push("Check system resource usage and available storage.");
            }

            return {
                issue: "Slow Performance",
                possibleCauses,
                recommendations
            };
        }

                case "overheating": {
            const timing = answers[0];
            const fanNoise = answers[1];

            const possibleCauses = [];
            const recommendations = [];

            if (timing === "During normal usage") {
                possibleCauses.push(
                    "Possible background processes or cooling system issues"
                );
                recommendations.push(
                    "Check CPU usage and ensure the laptop's air vents are not blocked."
                );
            }

            if (timing === "While gaming or heavy tasks") {
                possibleCauses.push(
                    "High processor or graphics workload"
                );
                recommendations.push(
                    "Reduce graphics settings and avoid running unnecessary applications."
                );
            }

            if (timing === "Immediately after startup") {
                possibleCauses.push(
                    "Startup applications or background processes may be increasing system temperature."
                );
                recommendations.push(
                    "Check startup applications and monitor CPU usage."
                );
            }

            if (timing === "All the time") {
                possibleCauses.push(
                    "Possible cooling or ventilation problem"
                );
                recommendations.push(
                    "Place the laptop on a hard, flat surface and check that its air vents are unobstructed."
                );
            }

            if (fanNoise === "Yes") {
                possibleCauses.push(
                    "Cooling fan may be working harder than usual or experiencing a problem."
                );
                recommendations.push(
                    "If unusual fan noise continues, have the cooling system inspected by a technician."
                );
            }

            if (possibleCauses.length === 0) {
                possibleCauses.push(
                    "Insufficient information to narrow down the overheating cause."
                );
                recommendations.push(
                    "Monitor temperatures and check ventilation."
                );
            }

            return {
                issue: "Laptop Overheating",
                possibleCauses,
                recommendations
            };
        }

        case "startup_problem": {
            const startupBehavior = answers[0];

            const possibleCauses = [];
            const recommendations = [];

            if (startupBehavior === "Nothing happens") {
                possibleCauses.push(
                    "Possible power supply, battery or charging issue."
                );
                recommendations.push(
                    "Check the power adapter and wall socket. If the laptop still does not respond, seek technician assistance."
                );
            }

            if (startupBehavior === "Power light turns on but screen stays blank") {
                possibleCauses.push(
                    "Possible display, memory or hardware initialization issue."
                );
                recommendations.push(
                    "Disconnect external devices and try restarting. If the screen remains blank, consult a technician."
                );
            }

            if (startupBehavior === "Laptop starts but gets stuck") {
                possibleCauses.push(
                    "Possible operating system or startup software issue."
                );
                recommendations.push(
                    "Try Windows Startup Repair using the Windows recovery environment."
                );
            }

            if (startupBehavior === "It repeatedly restarts") {
                possibleCauses.push(
                    "Possible operating system, driver or hardware instability."
                );
                recommendations.push(
                    "Disconnect external devices and check whether Windows recovery or Startup Repair can resolve the issue."
                );
            }

            return {
                issue: "Laptop Startup Problem",
                possibleCauses,
                recommendations
            };
        }


                case "battery_drain": {
            const drainSpeed = answers[0];
            const heating = answers[1];

            const possibleCauses = [];
            const recommendations = [];

            if (drainSpeed === "Within a few hours") {
                possibleCauses.push(
                    "High battery consumption from applications or background activity."
                );
                recommendations.push(
                    "Check battery usage settings to identify applications consuming excessive power."
                );
            }

            if (drainSpeed === "Within half a day") {
                possibleCauses.push(
                    "Higher-than-normal battery consumption."
                );
                recommendations.push(
                    "Reduce screen brightness and review background application activity."
                );
            }

            if (drainSpeed === "Only during heavy usage") {
                possibleCauses.push(
                    "Heavy applications, gaming or screen usage may be consuming more battery."
                );
                recommendations.push(
                    "Close unnecessary applications and reduce demanding activities when battery life matters."
                );
            }

            if (drainSpeed === "Suddenly drops in percentage") {
                possibleCauses.push(
                    "Possible battery health or battery percentage reporting issue."
                );
                recommendations.push(
                    "Check battery health if your phone supports it. Consider professional inspection if sudden drops continue."
                );
            }

            if (heating === "Yes") {
                possibleCauses.push(
                    "Heat may be contributing to increased battery consumption."
                );
                recommendations.push(
                    "Stop heavy usage and let the phone cool naturally. If it becomes unusually hot, stop using it and seek professional help."
                );
            }

            if (possibleCauses.length === 0) {
                possibleCauses.push(
                    "Insufficient information to narrow down the battery drain cause."
                );
                recommendations.push(
                    "Monitor battery usage and check battery health."
                );
            }

            return {
                issue: "Smartphone Battery Drain",
                possibleCauses,
                recommendations
            };
        }

        case "charging_problem": {
            const chargingBehavior = answers[0];

            const possibleCauses = [];
            const recommendations = [];

            if (chargingBehavior === "No charging indication") {
                possibleCauses.push(
                    "Possible charger, cable, power source or charging port issue."
                );
                recommendations.push(
                    "Try a compatible, undamaged charger and another power outlet. Do not insert objects into the charging port."
                );
            }

            if (chargingBehavior === "Charging is very slow") {
                possibleCauses.push(
                    "Possible incompatible charger, cable issue or background power consumption."
                );
                recommendations.push(
                    "Use the manufacturer's recommended charger and cable. Avoid heavy usage while charging."
                );
            }

            if (chargingBehavior === "Charging starts and stops") {
                possibleCauses.push(
                    "Possible loose cable connection, damaged cable or charging port issue."
                );
                recommendations.push(
                    "Check the cable for damage and try another compatible charger. Seek inspection if the issue continues."
                );
            }

            if (chargingBehavior === "Phone charges normally sometimes") {
                possibleCauses.push(
                    "Intermittent charger, cable or connection issue."
                );
                recommendations.push(
                    "Test with another compatible charger and cable."
                );
            }

            return {
                issue: "Smartphone Charging Problem",
                possibleCauses,
                recommendations
            };
        }

        case "connectivity_problem": {
            const connectivity = answers[0];

            const possibleCauses = [];
            const recommendations = [];

            if (connectivity === "No mobile network signal") {
                possibleCauses.push(
                    "Possible network coverage, SIM card or carrier issue."
                );
                recommendations.push(
                    "Check network coverage, enable and disable airplane mode, and contact your mobile network provider if the issue continues."
                );
            }

            if (connectivity === "Wi-Fi keeps disconnecting") {
                possibleCauses.push(
                    "Possible router instability or Wi-Fi configuration issue."
                );
                recommendations.push(
                    "Restart your router and reconnect your phone to the Wi-Fi network."
                );
            }

            if (connectivity === "Internet is very slow") {
                possibleCauses.push(
                    "Possible network congestion or weak connectivity."
                );
                recommendations.push(
                    "Check your connection on another device and move closer to the router if using Wi-Fi."
                );
            }

            if (connectivity === "Cannot connect to a network") {
                possibleCauses.push(
                    "Possible network settings, authentication or connectivity issue."
                );
                recommendations.push(
                    "Check your network credentials and restart your phone's network connection."
                );
            }

            return {
                issue: "Smartphone Connectivity Problem",
                possibleCauses,
                recommendations
            };
        }

        default:
            return null;
    }
};
