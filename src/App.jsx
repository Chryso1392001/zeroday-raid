import React, { useState, useEffect } from 'react';
import { Terminal, Award, Zap, Shield, Target, ChevronRight } from 'lucide-react';

const TryHarderGame = () => {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [points, setPoints] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [gameOutput, setGameOutput] = useState('');
  const [showTitle, setShowTitle] = useState(true);
  const [commandHistory, setCommandHistory] = useState([]);
  const [currentStage, setCurrentStage] = useState(0);

  // Host definitions with multiple stages for more complex challenges
  const hosts = [
    {
      id: 1,
      title: "Vulnerable Web Server",
      description: "You are connected to a Kali Linux machine. Your first task is to find your network address.",
      stages: [
        {
          hint: "Use a command that shows network interfaces.",
          expectedCommand: "ifconfig",
          output: "inet 192.168.1.100  netmask 255.255.255.0",
          followUp: "Great! Now proceed to scan the target host."
        },
        {
          hint: "Use a popular network scanning tool to scan IP 192.168.1.1",
          expectedCommand: "nmap -sS 192.168.1.1",
          output: "Scan Output: 1 open port - 80/tcp open",
          followUp: "Excellent! You've completed the first challenge."
        }
      ]
    },
    {
      id: 2,
      title: "Exposed Database Server",
      description: "Your task is to enumerate the database server with port 22 open.",
      stages: [
        {
          hint: "Use a brute-force tool against the user 'root' and IP 192.168.1.2.",
          expectedCommand: "hydra -l root -P wordlist.txt 192.168.1.2 ssh",
          output: "Brute-force Output: Password found for user 'root'",
          followUp: "Success! You've cracked the SSH credentials."
        }
      ]
    },
    {
      id: 3,
      title: "DNS Server",
      description: "Your task is to enumerate DNS records.",
      stages: [
        {
          hint: "Use a DNS enumeration tool against IP 192.168.1.3.",
          expectedCommand: "dnsrecon -d 192.168.1.3",
          output: "DNS Output: Found subdomains: sub1, sub2",
          followUp: "Great work! DNS enumeration complete."
        }
      ]
    },
    {
      id: 4,
      title: "Privilege Escalation on Linux",
      description: "Your task is to escalate your privileges on a Linux machine.",
      stages: [
        {
          hint: "Use a common privilege escalation enumeration command to gather information.",
          expectedCommand: "sudo -l",
          output: "User may run the following commands: (ALL) NOPASSWD: /usr/bin/vim",
          followUp: "Great! Now exploit the privilege escalation."
        },
        {
          hint: "Use the information gathered to escalate your privileges.",
          expectedCommand: "sudo vim -c ':!/bin/bash'",
          output: "You have successfully escalated your privileges!",
          followUp: "Excellent! You now have root access."
        }
      ]
    },
    {
      id: 5,
      title: "Windows Enumeration",
      description: "Your task is to enumerate a Windows machine.",
      stages: [
        {
          hint: "Use a Windows enumeration tool against IP 192.168.1.5.",
          expectedCommand: "nbtscan 192.168.1.5",
          output: "Found open SMB shares.",
          followUp: "Perfect! SMB enumeration successful."
        }
      ]
    },
    {
      id: 6,
      title: "Web Application Vulnerability",
      description: "Your task is to test a web application for common vulnerabilities.",
      stages: [
        {
          hint: "Use a web application scanner to check for SQL injection vulnerabilities.",
          expectedCommand: "sqlmap -u http://192.168.1.6/login.php --dbs",
          output: "Available databases found: users, products, admin",
          followUp: "Great! SQL injection vulnerability confirmed."
        },
        {
          hint: "Now extract data from the users database.",
          expectedCommand: "sqlmap -u http://192.168.1.6/login.php -D users --tables",
          output: "Tables found: accounts, profiles, sessions",
          followUp: "Excellent! You've successfully exploited the SQL injection."
        }
      ]
    },
    {
      id: 7,
      title: "Wireless Network Assessment",
      description: "Your task is to assess a wireless network for security weaknesses.",
      stages: [
        {
          hint: "Use a tool to scan for available wireless networks.",
          expectedCommand: "airodump-ng wlan0",
          output: "Found network: TestWiFi (WPA2) - BSSID: 00:11:22:33:44:55",
          followUp: "Network discovered! Now attempt to capture the handshake."
        },
        {
          hint: "Capture the WPA handshake for the discovered network.",
          expectedCommand: "airodump-ng -c 6 --bssid 00:11:22:33:44:55 -w capture wlan0",
          output: "WPA handshake captured successfully!",
          followUp: "Perfect! Handshake captured for offline cracking."
        }
      ]
    },
    {
      id: 8,
      title: "Buffer Overflow Exploitation",
      description: "Your task is to exploit a buffer overflow vulnerability in a binary.",
      stages: [
        {
          hint: "Use a debugger to analyze the vulnerable binary.",
          expectedCommand: "gdb ./vulnerable_app",
          output: "GDB initialized. Binary loaded for analysis.",
          followUp: "Good! Now find the offset for the buffer overflow."
        },
        {
          hint: "Generate a pattern to find the exact offset.",
          expectedCommand: "pattern_create -l 200",
          output: "Pattern created: Aa0Aa1Aa2Aa3Aa4Aa5...",
          followUp: "Excellent! You've generated the overflow pattern."
        }
      ]
    }
  ];

  const currentHost = hosts[currentLevel] || hosts[0];
  const currentStageData = currentHost.stages[currentStage] || currentHost.stages[0];

  const resetGame = () => {
    setCurrentLevel(0);
    setPoints(0);
    setCurrentStage(0);
    setCommandHistory([]);
    setGameOutput('');
    setUserInput('');
    setShowTitle(true);
  };

  const handleCommand = (e) => {
    e.preventDefault();
    const command = userInput.trim();
    
    if (!command) return;

    // Add to command history
    const newHistory = [...commandHistory, { command, prompt: "kali@zeroday-raid:~$" }];
    setCommandHistory(newHistory);

    if (command.toLowerCase() === currentStageData.expectedCommand.toLowerCase()) {
      // Correct command
      const successOutput = `✅ ${currentStageData.output}\n${currentStageData.followUp}`;
      setGameOutput(successOutput);
      
      // Check if this is the last stage of the current host
      if (currentStage < currentHost.stages.length - 1) {
        // Move to next stage
        setTimeout(() => {
          setCurrentStage(currentStage + 1);
          setGameOutput('');
        }, 2000);
      } else {
        // Move to next host
        setTimeout(() => {
          setPoints(points + 1);
          if (currentLevel < hosts.length - 1) {
            setCurrentLevel(currentLevel + 1);
            setCurrentStage(0);
          } else {
            setGameOutput("🎉 Congratulations! You've completed all challenges!");
            return;
          }
          setGameOutput('');
        }, 2000);
      }
    } else {
      // Incorrect command - provide more helpful feedback
      let feedback = "❌ Try Harder";
      
      // Give hints for common mistakes
      if (command.toLowerCase().includes('nmap') && !currentStageData.expectedCommand.toLowerCase().includes('nmap')) {
        feedback += "\n💡 This challenge doesn't require nmap.";
      } else if (command.toLowerCase().includes('ls') || command.toLowerCase().includes('dir')) {
        feedback += "\n💡 Try a networking or enumeration command.";
      }
      
      setGameOutput(feedback);
      setTimeout(() => setGameOutput(''), 2000);
    }

    setUserInput('');
  };

  if (showTitle) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-green-400 font-mono">
        <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-screen">
          <div className="text-center mb-8 animate-pulse">
            <div className="text-6xl mb-4">
              <Shield className="inline-block mr-4" />
              <Terminal className="inline-block" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-4 text-green-400">
              ZeroDay Raid
            </h1>
            <p className="text-xl md:text-2xl mb-2 text-cyan-400">
              The Penetration Testing Simulation
            </p>
            <div className="border-t border-b border-green-400 py-4 my-6">
              <p className="text-lg">Created by: Jean Chrysostome NDAYISABYE</p>
              <p className="text-sm text-gray-400">Sponsored by The <span className="text-red-400">Red</span><span className="text-blue-400">Blue</span> Labs</p>
            </div>
          </div>
          
          <div className="bg-gray-800 border border-green-400 rounded-lg p-6 mb-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <span className="flex items-center">
                <Target className="mr-2" size={20} />
                Current Host: {currentLevel + 1}
              </span>
              <span className="flex items-center">
                <Award className="mr-2" size={20} />
                Points: {points}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => setShowTitle(false)}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold text-lg transition-colors flex items-center"
            >
              Start Game <ChevronRight className="ml-2" size={20} />
            </button>
            
            <button
              onClick={resetGame}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-bold transition-colors"
            >
              Reset Progress
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-green-400 font-mono">
      {/* Header */}
      <div className="bg-gray-900 border-b border-green-400 p-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <button
              onClick={() => setShowTitle(true)}
              className="text-cyan-400 hover:text-cyan-300 flex items-center"
            >
              <Shield className="mr-2" size={20} />
              ZeroDay Raid
            </button>
            <span className="text-yellow-400">Host {currentLevel + 1}/{hosts.length}</span>
            <span className="flex items-center">
              <Zap className="mr-1" size={16} />
              {points} pts
            </span>
          </div>
          <button
            onClick={resetGame}
            className="text-red-400 hover:text-red-300 text-sm"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Challenge Info Panel */}
          <div className="lg:col-span-1">
            <div className="bg-gray-900 border border-green-400 rounded-lg p-4 mb-4">
              <h2 className="text-xl font-bold text-cyan-400 mb-2 flex items-center">
                <Target className="mr-2" size={20} />
                {currentHost.title}
              </h2>
              <p className="text-gray-300 mb-4">{currentHost.description}</p>
              
              <div className="bg-yellow-900 border-l-4 border-yellow-400 p-3 rounded">
                <p className="text-yellow-300 font-semibold">💡 Hint:</p>
                <p className="text-yellow-100">{currentStageData.hint}</p>
              </div>

              {/* Progress */}
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-400 mb-1">
                  <span>Stage Progress</span>
                  <span>{currentStage + 1}/{currentHost.stages.length}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentStage + 1) / currentHost.stages.length) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Overall Progress */}
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-400 mb-1">
                  <span>Overall Progress</span>
                  <span>{currentLevel + 1}/{hosts.length}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentLevel + 1) / hosts.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Terminal Panel */}
          <div className="lg:col-span-2">
            <div className="bg-black border border-green-400 rounded-lg overflow-hidden">
              {/* Terminal Header */}
              <div className="bg-gray-800 px-4 py-2 border-b border-green-400 flex items-center">
                <div className="flex space-x-2 mr-4">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <span className="text-gray-300">Terminal - Kali Linux</span>
              </div>

              {/* Terminal Content */}
              <div className="p-4 h-96 overflow-y-auto">
                {/* Command History */}
                {commandHistory.map((entry, index) => (
                  <div key={index} className="mb-2">
                    <div className="text-green-400">
                      <span className="text-cyan-400">{entry.prompt}</span> {entry.command}
                    </div>
                  </div>
                ))}

                {/* Current Output */}
                {gameOutput && (
                  <div className="mb-4 p-3 bg-gray-800 rounded border-l-4 border-blue-400">
                    <pre className="whitespace-pre-wrap text-white">{gameOutput}</pre>
                  </div>
                )}

                {/* Input Line */}
                <div className="flex items-center">
                  <span className="text-cyan-400 mr-2">kali@zeroday-raid:~$</span>
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleCommand(e);
                      }
                    }}
                    className="flex-1 bg-transparent border-none outline-none text-green-400 font-mono"
                    placeholder="Type your command here..."
                    autoFocus
                  />
                </div>
              </div>
            </div>

            {/* Help Panel */}
            <div className="mt-4 bg-gray-900 border border-green-400 rounded-lg p-4">
              <h3 className="text-lg font-bold text-cyan-400 mb-2">Quick Help</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-yellow-400 font-semibold">Common Commands:</p>
                  <ul className="text-gray-300 space-y-1">
                    <li>• ifconfig - Network info</li>
                    <li>• nmap - Port scanning</li>
                    <li>• hydra - Brute force</li>
                  </ul>
                </div>
                <div>
                  <p className="text-yellow-400 font-semibold">Tips:</p>
                  <ul className="text-gray-300 space-y-1">
                    <li>• Read hints carefully</li>
                    <li>• Commands are case-sensitive</li>
                    <li>• Use exact syntax</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TryHarderGame;