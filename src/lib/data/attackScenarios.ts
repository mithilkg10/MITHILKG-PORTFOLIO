/** Generated from VYOMRIX frontend/src/lib/engine/scenarios.ts and the Sigma rule titles in detection_content. */
export type Response = { action: "isolate_host" | "block_ip" | "disable_account" | "waf_mode"; target: string; label: string };
export type AttackStep = { at: number; span?: number; label: string; technique: string; host: string; hosts?: string[]; account?: string; attackerIp?: boolean; rules: string[] };
export type Scenario = { id: string; name: string; attacker: string; hosts: string[]; responses: Response[]; steps: AttackStep[] };

export const scenarios: Scenario[] = [
  {
    "id": "phish-ransom",
    "name": "Phishing to ransomware staging",
    "attacker": "192.0.2.44",
    "hosts": [
      "win-endpoint-01",
      "fs-lab-01"
    ],
    "responses": [
      {
        "action": "isolate_host",
        "target": "win-endpoint-01",
        "label": "Isolate the endpoint"
      },
      {
        "action": "disable_account",
        "target": "CORP\\svc_backup",
        "label": "Disable the stolen account"
      },
      {
        "action": "isolate_host",
        "target": "fs-lab-01",
        "label": "Isolate the file server"
      }
    ],
    "steps": [
      {
        "at": 2,
        "label": "Invoice lure opened",
        "technique": "T1566.001",
        "host": "win-endpoint-01",
        "hosts": [
          "win-endpoint-01"
        ],
        "rules": [
          "Threat intel match"
        ]
      },
      {
        "at": 6,
        "label": "Macro runs encoded PowerShell",
        "technique": "T1059.001",
        "host": "win-endpoint-01",
        "hosts": [
          "win-endpoint-01"
        ],
        "rules": [
          "Office Application Spawning a Script Interpreter",
          "PowerShell Encoded Command",
          "Encoded PowerShell Download Cradle"
        ]
      },
      {
        "at": 10,
        "label": "Stager calls back to C2",
        "technique": "T1071.001",
        "host": "win-endpoint-01",
        "hosts": [
          "win-endpoint-01"
        ],
        "rules": [
          "PowerShell Network Connection on Non Standard Port",
          "Threat intel match"
        ]
      },
      {
        "at": 16,
        "label": "LSASS memory dumped",
        "technique": "T1003.001",
        "host": "win-endpoint-01",
        "hosts": [
          "win-endpoint-01"
        ],
        "rules": [
          "LSASS Memory Dump via Comsvcs MiniDump",
          "Suspicious LSASS Process Access"
        ]
      },
      {
        "at": 22,
        "label": "Domain reconnaissance",
        "technique": "T1087.002",
        "host": "win-endpoint-01",
        "hosts": [
          "win-endpoint-01"
        ],
        "rules": [
          "Domain Discovery Commands"
        ]
      },
      {
        "at": 30,
        "label": "PsExec to the file server",
        "technique": "T1021.002",
        "host": "fs-lab-01",
        "hosts": [
          "win-endpoint-01",
          "fs-lab-01"
        ],
        "rules": [
          "Remote Admin Share Access",
          "PsExec Service Installation"
        ]
      },
      {
        "at": 38,
        "label": "Defender switched off",
        "technique": "T1562.001",
        "host": "fs-lab-01",
        "hosts": [
          "fs-lab-01"
        ],
        "rules": [
          "Defender Real Time Protection Disabled via PowerShell"
        ]
      },
      {
        "at": 44,
        "label": "Shadow copies deleted",
        "technique": "T1490",
        "host": "fs-lab-01",
        "hosts": [
          "fs-lab-01"
        ],
        "rules": [
          "Shadow Copy Deletion"
        ]
      },
      {
        "at": 50,
        "label": "Security log cleared",
        "technique": "T1070.001",
        "host": "fs-lab-01",
        "hosts": [
          "fs-lab-01"
        ],
        "rules": [
          "Windows Event Log Cleared"
        ]
      }
    ]
  },
  {
    "id": "web-compromise",
    "name": "Web application compromise",
    "attacker": "203.0.113.77",
    "hosts": [
      "api-staging-01"
    ],
    "responses": [
      {
        "action": "waf_mode",
        "target": "api-staging-01",
        "label": "Set the WAF to blocking"
      },
      {
        "action": "block_ip",
        "target": "attacker",
        "label": "Block the attacker at the edge"
      },
      {
        "action": "isolate_host",
        "target": "api-staging-01",
        "label": "Isolate the web server"
      }
    ],
    "steps": [
      {
        "at": 2,
        "span": 10,
        "label": "Automated SQL injection scan",
        "technique": "T1595.002",
        "host": "api-staging-01",
        "hosts": [
          "api-staging-01"
        ],
        "rules": [
          "Web Vulnerability Scanner User Agent",
          "WAF SQL Injection Attempt",
          "Threat intel match"
        ]
      },
      {
        "at": 14,
        "label": "Users table extracted",
        "technique": "T1190",
        "host": "api-staging-01",
        "hosts": [
          "api-staging-01"
        ],
        "rules": [
          "SQL Injection Returned Data",
          "WAF SQL Injection Attempt"
        ]
      },
      {
        "at": 20,
        "label": "Traversal reads /etc/passwd",
        "technique": "T1190",
        "host": "api-staging-01",
        "hosts": [
          "api-staging-01"
        ],
        "rules": [
          "WAF Path Traversal or Local File Access"
        ]
      },
      {
        "at": 26,
        "label": "PHP web shell uploaded",
        "technique": "T1505.003",
        "host": "api-staging-01",
        "hosts": [
          "api-staging-01"
        ],
        "rules": [
          "Web Shell Uploaded",
          "WAF Remote Code Execution Attempt"
        ]
      },
      {
        "at": 32,
        "label": "Web shell executes commands",
        "technique": "T1059.004",
        "host": "api-staging-01",
        "hosts": [
          "api-staging-01"
        ],
        "rules": [
          "Web Server Process Spawning a Shell",
          "Reconnaissance Commands by Web Service Account",
          "Web Shell Uploaded"
        ]
      },
      {
        "at": 38,
        "label": "Dropper downloaded and run",
        "technique": "T1105",
        "host": "api-staging-01",
        "hosts": [
          "api-staging-01"
        ],
        "attackerIp": true,
        "rules": [
          "Linux Download and Execute",
          "Threat intel match"
        ]
      },
      {
        "at": 44,
        "label": "Reverse shell opened",
        "technique": "T1059.004",
        "host": "api-staging-01",
        "hosts": [
          "api-staging-01"
        ],
        "rules": [
          "Shell With Outbound Connection",
          "Threat intel match"
        ]
      }
    ]
  },
  {
    "id": "ssh-exfil",
    "name": "SSH brute force and DNS exfiltration",
    "attacker": "203.0.113.200",
    "hosts": [
      "linux-jump-01",
      "db-lab-01"
    ],
    "responses": [
      {
        "action": "block_ip",
        "target": "attacker",
        "label": "Block the attacker at the edge"
      },
      {
        "action": "disable_account",
        "target": "deploy",
        "label": "Disable the deploy account"
      },
      {
        "action": "isolate_host",
        "target": "db-lab-01",
        "label": "Isolate the database"
      }
    ],
    "steps": [
      {
        "at": 2,
        "span": 12,
        "label": "SSH password guessing",
        "technique": "T1110.001",
        "host": "linux-jump-01",
        "hosts": [
          "linux-jump-01"
        ],
        "attackerIp": true,
        "rules": [
          "SSH Brute Force"
        ]
      },
      {
        "at": 16,
        "label": "deploy password guessed",
        "technique": "T1078",
        "host": "linux-jump-01",
        "hosts": [
          "linux-jump-01"
        ],
        "attackerIp": true,
        "rules": [
          "SSH Brute Force Followed by Successful Password Logon"
        ]
      },
      {
        "at": 22,
        "label": "Pivot to db-lab-01",
        "technique": "T1021.004",
        "host": "db-lab-01",
        "hosts": [
          "linux-jump-01",
          "db-lab-01"
        ],
        "account": "deploy",
        "rules": []
      },
      {
        "at": 28,
        "label": "Customers table dumped",
        "technique": "T1560.001",
        "host": "db-lab-01",
        "hosts": [
          "db-lab-01"
        ],
        "account": "deploy",
        "rules": [
          "Database Dump Archived in Hidden Temp Folder"
        ]
      },
      {
        "at": 34,
        "span": 22,
        "label": "Data smuggled out over DNS",
        "technique": "T1048.003",
        "host": "db-lab-01",
        "hosts": [
          "db-lab-01"
        ],
        "rules": [
          "DNS Tunnelling Long Subdomain",
          "High Volume DNS Tunnelling to One Domain"
        ]
      }
    ]
  }
];
