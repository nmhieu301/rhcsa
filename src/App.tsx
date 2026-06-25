import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal as TerminalIcon, 
  BookOpen, 
  Award, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  RotateCw, 
  User, 
  Cpu, 
  Layers, 
  Sliders, 
  Shield, 
  HelpCircle, 
  Send, 
  Sparkles, 
  Timer, 
  ChevronRight, 
  Search, 
  Menu, 
  X, 
  BookMarked,
  Check,
  Play
} from 'lucide-react';
import { supabase } from './supabase';

// Lấy hoặc tạo user_id ngẫu nhiên cho client local để đồng bộ với Supabase
const getClientId = () => {
  let cid = localStorage.getItem('rhcsa_prep_client_id');
  if (!cid) {
    cid = 'user_' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('rhcsa_prep_client_id', cid);
  }
  return cid;
};
const CLIENT_ID = getClientId();

// --- INITIAL STATES & CONFIGURATIONS ---

// API Key cho Gemini (Sẽ được môi trường chạy điền tự động)
const apiKey = "";

// 1. Dữ liệu Lý thuyết RHCSA EX200 (Tiếng Việt)
const THEORY_MODULES = [
  {
    id: "essential-tools",
    title: "1. Công cụ Cơ bản (Essential Tools)",
    icon: Cpu,
    description: "Sử dụng shell, quản lý file, chuyển hướng dòng dữ liệu và các công cụ tìm kiếm cơ bản.",
    topics: [
      {
        title: "Sử dụng Shell & Quản lý File",
        content: `Để thi tốt RHCSA, bạn cần thành thạo các lệnh điều hướng và quản lý tệp tin cơ bản:
- \`cd\`: Di chuyển thư mục (ví dụ: \`cd /var/log\`).
- \`ls\`: Liệt kê tệp tin (thường dùng \`ls -la\` để hiển thị chi tiết và tệp ẩn).
- \`mkdir -p\`: Tạo thư mục phân cấp (ví dụ: \`mkdir -p /data/backup/daily\`).
- \`cp\`, \`mv\`, \`rm\`: Sao chép, di chuyển/đổi tên và xóa tệp/thư mục (sử dụng \`rm -rf\` cẩn thận).
- \`tar\`: Nén và giải nén (ví dụ tạo lưu trữ: \`tar -cvzf archive.tar.gz /source\`, giải nén: \`tar -xvzf archive.tar.gz -C /target\`).`
      },
      {
        title: "Chuyển hướng Dòng dữ liệu (Redirection)",
        content: `Cách sử dụng các toán tử chuyển hướng để ghi log hoặc lọc thông tin:
- \`>\`: Ghi đè nội dung vào file (ví dụ: \`echo "hello" > file.txt\`).
- \`>>\`: Ghi nối tiếp vào cuối file (ví dụ: \`echo "world" >> file.txt\`).
- \`2>\`: Chuyển hướng thông báo lỗi (stderr) vào tệp (ví dụ: \`find / -name "*.conf" 2> error.log\`).
- \`|\`: Pipe (Đường ống) truyền đầu ra của lệnh trước làm đầu vào của lệnh sau (ví dụ: \`cat /etc/passwd | grep student\`).`
      }
    ]
  },
  {
    id: "user-management",
    title: "2. Quản lý Người dùng & Nhóm (Users & Groups)",
    icon: User,
    description: "Tạo mới, chỉnh sửa thông tin tài khoản, cấp quyền sudo và quản lý thành viên nhóm.",
    topics: [
      {
        title: "Tạo và Sửa tài khoản người dùng",
        content: `Quản lý vòng đời tài khoản hệ thống:
- \`useradd\`: Tạo người dùng mới (ví dụ: \`useradd -u 2000 -g developers john\`).
- \`usermod\`: Thay đổi thuộc tính (ví dụ thêm nhóm phụ: \`usermod -aG wheel john\`).
- \`userdel -r\`: Xóa người dùng và dọn sạch thư mục home (ví dụ: \`userdel -r john\`).
- \`passwd\`: Đổi mật khẩu cho người dùng (ví dụ: \`passwd john\`).`
      },
      {
        title: "Quản lý Nhóm người dùng",
        content: `Tạo nhóm và quản trị thành viên:
- \`groupadd\`: Tạo nhóm mới (ví dụ: \`groupadd -g 3000 sysadmins\`).
- \`groupmod\`: Đổi tên hoặc GID của nhóm.
- \`gpasswd -a\`: Thêm nhanh một thành viên vào nhóm (ví dụ: \`gpasswd -a student sysadmins\`).`
      }
    ]
  },
  {
    id: "security",
    title: "3. Tường lửa & SELinux (Firewall & SELinux)",
    icon: Shield,
    description: "Thiết lập quy tắc firewall-cmd vĩnh viễn, quản lý SELinux Enforcing/Permissive và xử lý port dịch vụ.",
    topics: [
      {
        title: "Cấu hình Tường lửa (firewall-cmd)",
        content: `Quản lý lưu lượng mạng an toàn trong RHEL:
- Xem cấu hình hiện tại: \`firewall-cmd --list-all\`
- Mở dịch vụ vĩnh viễn: \`firewall-cmd --add-service=http --permanent\`
- Mở cổng cụ thể: \`firewall-cmd --add-port=8080/tcp --permanent\`
- Tải lại tường lửa để áp dụng: \`firewall-cmd --reload\`
- Khởi động dịch vụ firewall: \`systemctl enable --now firewalld\``
      },
      {
        title: "Cơ bản SELinux (Security-Enhanced Linux)",
        content: `SELinux cung cấp cơ chế bảo mật nâng cao kiểm soát truy cập bắt buộc:
- Kiểm tra trạng thái hiện tại: \`getenforce\` hoặc \`sestatus\`
- Chuyển chế độ tức thời: \`setenforce 1\` (Enforcing) hoặc \`setenforce 0\` (Permissive).
- Thiết lập vĩnh viễn trong file cấu hình: Chỉnh sửa \`/etc/selinux/config\` đặt dòng \`SELINUX=enforcing\`.
- Đổi nhãn SELinux cho file: \`chcon -t httpd_sys_content_t /web/index.html\` hoặc \`restorecon -Rv /web\` để phục hồi mặc định.`
      }
    ]
  }
];

// 2. Dữ liệu trắc nghiệm ôn tập (10 câu hỏi mẫu EX200)
const QUIZ_QUESTIONS = [
  {
    question: "Tệp tin cấu hình nào dùng để xác định chế độ hoạt động vĩnh viễn của SELinux sau khi khởi động lại hệ thống?",
    options: [
      "/etc/sysconfig/selinux",
      "/etc/selinux/config",
      "/var/selinux/config",
      "/etc/selinux.conf"
    ],
    answer: 1,
    category: "SELinux",
    explanation: "File '/etc/selinux/config' (hoặc liên kết mềm /etc/sysconfig/selinux) là tệp chính để cấu hình chế độ khởi động mặc định (Enforcing, Permissive, Disabled) cho SELinux."
  },
  {
    question: "Để thêm người dùng 'alice' vào nhóm phụ 'admin_group' mà không loại bỏ cô ấy ra khỏi các nhóm phụ hiện tại, bạn dùng lệnh nào?",
    options: [
      "usermod -g admin_group alice",
      "usermod -G admin_group alice",
      "usermod -a -G admin_group alice",
      "useradd -G admin_group alice"
    ],
    answer: 2,
    category: "User Management",
    explanation: "Tham số '-aG' (append Groups) được dùng với 'usermod' để bổ sung nhóm phụ mới mà giữ nguyên các nhóm cũ của tài khoản đó."
  },
  {
    question: "Trong khi thi RHCSA, khi bạn thiết lập phân vùng lưu trữ hoặc cấu hình firewall, yêu cầu cốt lõi bắt buộc là gì?",
    options: [
      "Cấu hình chỉ cần hoạt động tạm thời.",
      "Cấu hình phải duy trì vĩnh viễn và tồn tại sau khi reboot máy chủ (survive reboot).",
      "Cấu hình phải bảo mật tuyệt đối.",
      "Cấu hình phải được nén bằng tar."
    ],
    answer: 1,
    category: "Exam Strategy",
    explanation: "Giám khảo thi RHCSA sẽ restart toàn bộ máy ảo trước khi tiến hành chấm điểm tự động. Mọi bài thi không tồn tại sau reboot (như không ghi fstab, không thêm --permanent trong firewall) sẽ nhận 0 điểm."
  },
  {
    question: "Lệnh nào dùng để tải lại cấu hình tường lửa (firewalld) sau khi thêm dịch vụ bằng tham số --permanent?",
    options: [
      "systemctl restart firewalld",
      "firewall-cmd --reload",
      "firewall-cmd --restart",
      "firewall-cmd --refresh"
    ],
    answer: 1,
    category: "Firewall",
    explanation: "Lệnh 'firewall-cmd --reload' giúp nạp lại các quy tắc tường lửa vĩnh viễn (permanent) vào bộ nhớ hoạt động mà không làm đứt quãng kết nối mạng hiện tại."
  },
  {
    question: "Khi một thư mục được kích hoạt cờ SetGID (chmod g+s), các tệp tin mới được tạo bên trong thư mục đó sẽ nhận thuộc tính gì đặc biệt?",
    options: [
      "Nhận chủ sở hữu (Owner) của thư mục cha.",
      "Nhận nhóm sở hữu (Group) của thư mục cha.",
      "Tự động đổi nhãn SELinux.",
      "Không ai có quyền xóa."
    ],
    answer: 1,
    category: "Permissions",
    explanation: "SetGID áp dụng trên thư mục đảm bảo mọi tệp tin mới tạo bên trong sẽ kế thừa Group sở hữu của thư mục cha đó, hỗ trợ đắc lực cho làm việc nhóm chia sẻ tài nguyên."
  }
];

// 3. Danh sách các bài Lab giả lập Terminal tương tác
const LAB_SCENARIOS = [
  {
    id: "lab-user-creation",
    title: "Bài 1: Tạo Nhóm và Cấu hình Người dùng",
    difficulty: "Dễ",
    points: 10,
    objective: "Tạo một nhóm có tên 'admin_group'. Sau đó tạo người dùng 'alice' thuộc nhóm phụ 'admin_group' và có shell mặc định là '/bin/bash'.",
    hints: [
      "Tạo nhóm: groupadd admin_group",
      "Tạo người dùng: useradd -G admin_group -s /bin/bash alice"
    ],
    tasks: [
      "Tạo nhóm tên 'admin_group'",
      "Tạo người dùng tên 'alice' có nhóm phụ là 'admin_group'",
      "Đảm bảo login shell của alice là '/bin/bash'"
    ],
    validationRules: [
      {
        desc: "Nhóm 'admin_group' phải tồn tại trên hệ thống",
        check: (state) => state.groups.includes("admin_group")
      },
      {
        desc: "Người dùng 'alice' phải tồn tại",
        check: (state) => state.users.some(u => u.name === "alice")
      },
      {
        desc: "Alice phải thuộc nhóm phụ 'admin_group'",
        check: (state) => state.users.find(u => u.name === "alice")?.groups.includes("admin_group") === true
      },
      {
        desc: "Shell mặc định của Alice là /bin/bash",
        check: (state) => state.users.find(u => u.name === "alice")?.shell === "/bin/bash"
      }
    ]
  },
  {
    id: "lab-setgid-setup",
    title: "Bài 2: Phân quyền Thư mục dùng chung (SetGID)",
    difficulty: "Trung bình",
    points: 15,
    objective: "Tạo thư mục '/opt/shared_docs'. Thiết lập Group sở hữu của thư mục này là nhóm 'student'. Phân quyền sao cho mọi tệp tin mới tạo bên trong thư mục này đều tự động thuộc nhóm 'student' (sử dụng SetGID).",
    hints: [
      "Tạo thư mục: mkdir /opt/shared_docs",
      "Đổi nhóm sở hữu: chown :student /opt/shared_docs",
      "Kích hoạt SetGID: chmod g+s /opt/shared_docs hoặc chmod 2775 /opt/shared_docs"
    ],
    tasks: [
      "Tạo thư mục '/opt/shared_docs'",
      "Đổi nhóm sở hữu thư mục về 'student'",
      "Bật quyền SetGID trên thư mục '/opt/shared_docs'"
    ],
    validationRules: [
      {
        desc: "Thư mục '/opt/shared_docs' phải tồn tại trong Mock FS",
        check: (state) => state.fs["/opt/shared_docs"]?.type === 'dir'
      },
      {
        desc: "Nhóm sở hữu của thư mục phải là 'student'",
        check: (state) => state.fs["/opt/shared_docs"]?.group === 'student'
      },
      {
        desc: "Quyền SetGID phải được kích hoạt trên thư mục '/opt/shared_docs'",
        check: (state) => state.fs["/opt/shared_docs"]?.setgid === true
      }
    ]
  },
  {
    id: "lab-firewall-http",
    title: "Bài 3: Quản lý Dịch vụ & Mở cổng Firewall",
    difficulty: "Trung bình",
    points: 20,
    objective: "Kích hoạt dịch vụ web Apache ('httpd') khởi động cùng hệ thống. Cấu hình tường lửa cho phép lưu lượng web đi vào (dịch vụ 'http') vĩnh viễn.",
    hints: [
      "Kích hoạt httpd: systemctl enable --now httpd",
      "Kích hoạt firewall: systemctl start firewalld (mặc định đã chạy trong giả lập)",
      "Mở dịch vụ http vĩnh viễn: firewall-cmd --add-service=http --permanent",
      "Tải lại tường lửa: firewall-cmd --reload"
    ],
    tasks: [
      "Dịch vụ 'httpd' phải được cấu hình tự động khởi động (Enabled)",
      "Tường lửa đã mở dịch vụ 'http' vĩnh viễn"
    ],
    validationRules: [
      {
        desc: "Dịch vụ 'httpd' phải được cấu hình tự động khởi động (Enabled)",
        check: (state) => state.services["httpd"]?.enabled === true
      },
      {
        desc: "Tường lửa đã mở dịch vụ 'http' vĩnh viễn",
        check: (state) => state.firewallRules.includes("http")
      }
    ]
  }
];

// --- APP COMPONENT ---
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theorySearch, setTheorySearch] = useState('');
  const [expandedModule, setExpandedModule] = useState(null);
  
  // Quiz State
  const [quizScore, setQuizScore] = useState(0);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  
  // Practical Lab State
  const [selectedLab, setSelectedLab] = useState(LAB_SCENARIOS[0]);
  const [labPoints, setLabPoints] = useState<Record<string, number>>({});
  const [labCompleted, setLabCompleted] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  
  // Custom Linux State Simulator (Mô phỏng Hệ thống Linux trong bộ nhớ)
  const [systemState, setSystemState] = useState({
    currentDir: "/root",
    fs: {
      "/root": { type: "dir", owner: "root", group: "root", perms: "750" },
      "/opt": { type: "dir", owner: "root", group: "root", perms: "755" },
      "/etc": { type: "dir", owner: "root", group: "root", perms: "755" },
      "/etc/fstab": { type: "file", owner: "root", group: "root", perms: "644", content: "# root fstab config" }
    } as Record<string, any>,
    users: [
      { name: "root", uid: 0, groups: ["root"], shell: "/bin/bash" },
      { name: "student", uid: 1000, groups: ["student", "wheel"], shell: "/bin/bash" }
    ],
    groups: ["root", "student", "wheel"],
    services: {
      "httpd": { active: false, enabled: false },
      "firewalld": { active: true, enabled: true },
      "sshd": { active: true, enabled: true }
    } as Record<string, any>,
    firewallRules: ["ssh"],
    selinux: "Enforcing",
    commandHistory: [] as string[]
  });

  // Terminal Input State
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalLogs, setTerminalLogs] = useState([
    { type: 'info', text: 'Red Hat Enterprise Linux 9.2 (Ootpa) - Giả lập Học tập RHCSA' },
    { type: 'info', text: 'Gõ "help" để xem danh sách các lệnh được hỗ trợ. Gõ "clear" để xóa màn hình.' },
    { type: 'info', text: 'Hệ thống giả lập sẵn sàng. Hãy hoàn thành các nhiệm vụ bên trái.' }
  ]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // AI Assistant Chat State
  const [aiInput, setAiInput] = useState('');
  const [aiLogs, setAiLogs] = useState([
    { sender: 'ai', text: 'Xin chào! Tôi là Trợ lý Học tập AI RHCSA. Tôi có thể giúp bạn giải thích tất cả các lệnh Linux phức tạp, phân tích lỗi cấu hình hệ thống, hoặc cung cấp hướng dẫn giải bài thi EX200. Hãy đặt câu hỏi cho tôi nhé!' }
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  // Cuộn xuống cuối Terminal khi có log mới
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs]);

  // Sync with Supabase on mount
  useEffect(() => {
    async function loadProgress() {
      try {
        // Tải trước từ LocalStorage
        const saved = localStorage.getItem('rhcsa_prep_progress');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.labCompleted) setLabCompleted(parsed.labCompleted);
          if (parsed.labPoints) setLabPoints(parsed.labPoints);
          if (parsed.quizScore !== undefined) setQuizScore(parsed.quizScore);
        }

        // Tải từ Supabase
        const { data, error } = await supabase
          .from('rhcsa_progress')
          .select('progress')
          .eq('user_id', CLIENT_ID)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching progress from Supabase:', error);
        }

        if (data && data.progress) {
          const p = data.progress;
          if (p.labCompleted) setLabCompleted(p.labCompleted);
          if (p.labPoints) setLabPoints(p.labPoints);
          if (p.quizScore !== undefined) setQuizScore(p.quizScore);
          localStorage.setItem('rhcsa_prep_progress', JSON.stringify(p));
        }
      } catch (err) {
        console.error('Failed to load progress from Supabase:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProgress();
  }, []);

  const saveProgress = async (updatedCompleted: any, updatedPoints: any, updatedQuizScore: number) => {
    const newProgress = {
      labCompleted: updatedCompleted,
      labPoints: updatedPoints,
      quizScore: updatedQuizScore
    };
    localStorage.setItem('rhcsa_prep_progress', JSON.stringify(newProgress));

    try {
      const { error } = await supabase
        .from('rhcsa_progress')
        .upsert({ 
          user_id: CLIENT_ID, 
          progress: newProgress,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (error) {
        console.error('Error updating progress on Supabase:', error);
      }
    } catch (err) {
      console.error('Failed to sync progress with Supabase:', err);
    }
  };

  // --- MOCK TERMINAL COMMAND PARSER & EXECUTER ---
  const handleCommandSubmit = (e) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const fullCmd = terminalInput.trim();
    setTerminalInput('');

    // Lưu history
    setSystemState(prev => ({
      ...prev,
      commandHistory: [...prev.commandHistory, fullCmd]
    }));

    // Thêm dòng log lệnh của user
    setTerminalLogs(prev => [...prev, { type: 'cmd', text: `[root@localhost ${systemState.currentDir === '/root' ? '~' : systemState.currentDir}]# ${fullCmd}` }]);

    // Phân tích cú pháp lệnh
    const parts = fullCmd.split(/\s+/);
    const cmd = parts[0];
    const args = parts.slice(1);

    let output = "";
    let status = "success"; // hoặc "error"

    // Bộ phân tích cú pháp lệnh cơ bản
    switch (cmd) {
      case "help":
        output = `Các lệnh giả lập được hỗ trợ:
  - Hướng dẫn cơ bản: help, clear, pwd, ls, cd, cat, mkdir, touch
  - Quản trị người dùng: useradd, groupadd, usermod, userdel
  - Phân quyền: chmod, chown
  - Quản lý dịch vụ: systemctl [start|stop|restart|enable|disable|status] [dịch vụ]
  - Tường lửa: firewall-cmd [--add-service=...] [--permanent] [--reload] [--list-all]
  - Bảo mật: setenforce, getenforce`;
        break;

      case "clear":
        setTerminalLogs([]);
        return;

      case "pwd":
        output = systemState.currentDir;
        break;

      case "ls": {
        const targetDir = args[0] || systemState.currentDir;
        const matchingFiles = Object.keys(systemState.fs).filter(path => {
          if (path === targetDir) return false;
          const parent = path.substring(0, path.lastIndexOf('/')) || '/';
          return parent === targetDir;
        });

        if (matchingFiles.length === 0) {
          output = "Thư mục trống hoặc không tồn tại.";
        } else {
          output = matchingFiles.map(path => {
            const name = path.substring(path.lastIndexOf('/') + 1);
            const item = systemState.fs[path];
            const typeIndicator = item.type === 'dir' ? '/' : '';
            return `${item.perms} ${item.owner} ${item.group} ${name}${typeIndicator}`;
          }).join("\n");
        }
        break;
      }

      case "cd": {
        const path = args[0];
        if (!path || path === "~" || path === "/root") {
          setSystemState(prev => ({ ...prev, currentDir: "/root" }));
        } else if (path === "..") {
          const parts = systemState.currentDir.split('/');
          parts.pop();
          const parent = parts.join('/') || '/';
          setSystemState(prev => ({ ...prev, currentDir: parent }));
        } else {
          let target = path.startsWith('/') ? path : `${systemState.currentDir}/${path}`;
          target = target.replace(/\/+/g, '/');
          if (target.endsWith('/') && target !== '/') target = target.slice(0, -1);

          if (systemState.fs[target] && systemState.fs[target].type === "dir") {
            setSystemState(prev => ({ ...prev, currentDir: target }));
          } else {
            output = `cd: không tìm thấy thư mục hoặc tệp tin: ${path}`;
            status = "error";
          }
        }
        break;
      }

      case "mkdir": {
        const pathArg = args.find(a => !a.startsWith("-"));
        if (!pathArg) {
          output = "mkdir: thiếu đối số thư mục";
          status = "error";
          break;
        }

        let targetPath = pathArg.startsWith('/') ? pathArg : `${systemState.currentDir}/${pathArg}`;
        targetPath = targetPath.replace(/\/+/g, '/');

        setSystemState(prev => {
          const newFs = { ...prev.fs };
          newFs[targetPath] = {
            type: "dir",
            owner: "root",
            group: "root",
            perms: "755",
            setgid: false
          };
          return { ...prev, fs: newFs };
        });
        output = `Đã tạo thư mục: ${targetPath}`;
        break;
      }

      case "touch": {
        const pathArg = args.find(a => !a.startsWith("-"));
        if (!pathArg) {
          output = "touch: thiếu đối số tệp tin";
          status = "error";
          break;
        }

        let targetPath = pathArg.startsWith('/') ? pathArg : `${systemState.currentDir}/${pathArg}`;
        targetPath = targetPath.replace(/\/+/g, '/');

        setSystemState(prev => {
          const newFs = { ...prev.fs };
          newFs[targetPath] = {
            type: "file",
            owner: "root",
            group: "root",
            perms: "644",
            content: ""
          };
          return { ...prev, fs: newFs };
        });
        output = `Đã tạo tệp tin trống: ${targetPath}`;
        break;
      }

      case "cat": {
        const pathArg = args[0];
        if (!pathArg) {
          output = "cat: thiếu đối số tệp tin";
          status = "error";
          break;
        }

        let targetPath = pathArg.startsWith('/') ? pathArg : `${systemState.currentDir}/${pathArg}`;
        targetPath = targetPath.replace(/\/+/g, '/');

        const fileItem = systemState.fs[targetPath];
        if (fileItem && fileItem.type === 'file') {
          output = fileItem.content || "";
        } else {
          output = `cat: không thấy tệp tin: ${pathArg}`;
          status = "error";
        }
        break;
      }

      case "useradd": {
        const username = args.find(a => !a.startsWith("-"));
        if (!username) {
          output = "useradd: thiếu tên đăng nhập";
          status = "error";
          break;
        }

        const GIndex = args.indexOf("-G");
        let groupName = "";
        if (GIndex !== -1 && args[GIndex + 1]) {
          groupName = args[GIndex + 1];
        }

        const sIndex = args.indexOf("-s");
        let shell = "/bin/bash";
        if (sIndex !== -1 && args[sIndex + 1]) {
          shell = args[sIndex + 1];
        }

        setSystemState(prev => {
          const newUser = {
            name: username,
            uid: prev.users.length + 1000,
            groups: [username, groupName].filter(Boolean),
            shell: shell
          };
          const newFs = { ...prev.fs };
          newFs[`/home/${username}`] = { type: "dir", owner: username, group: username, perms: "700" };

          return {
            ...prev,
            users: [...prev.users, newUser],
            groups: [...prev.groups, username],
            fs: newFs
          };
        });
        output = `Đã tạo người dùng: ${username}`;
        break;
      }

      case "groupadd": {
        const groupname = args.find(a => !a.startsWith("-"));
        if (!groupname) {
          output = "groupadd: thiếu tên nhóm";
          status = "error";
          break;
        }

        setSystemState(prev => ({
          ...prev,
          groups: [...prev.groups, groupname]
        }));
        output = `Đã tạo nhóm: ${groupname}`;
        break;
      }

      case "chmod": {
        const perms = args[0];
        const file = args[1];

        if (!perms || !file) {
          output = "chmod: thiếu tham số. Cú pháp: chmod [perms] [path]";
          status = "error";
          break;
        }

        let targetPath = file.startsWith('/') ? file : `${systemState.currentDir}/${file}`;
        targetPath = targetPath.replace(/\/+/g, '/');

        setSystemState(prev => {
          if (!prev.fs[targetPath]) {
            output = `chmod: không tìm thấy tệp hoặc thư mục: ${file}`;
            return prev;
          }

          const newFs = { ...prev.fs };
          const item = { ...newFs[targetPath] };
          item.perms = perms;

          if (perms.startsWith("2") || perms.includes("g+s")) {
            item.setgid = true;
          }

          newFs[targetPath] = item;
          output = `Đã đổi quyền hạn của ${file} thành ${perms}`;
          return { ...prev, fs: newFs };
        });
        break;
      }

      case "chown": {
        const ownership = args[0];
        const file = args[1];

        if (!ownership || !file) {
          output = "chown: thiếu tham số. Cú pháp: chown [owner]:[group] [path]";
          status = "error";
          break;
        }

        let targetPath = file.startsWith('/') ? file : `${systemState.currentDir}/${file}`;
        targetPath = targetPath.replace(/\/+/g, '/');

        setSystemState(prev => {
          if (!prev.fs[targetPath]) {
            output = `chown: không tìm thấy tệp hoặc thư mục: ${file}`;
            return prev;
          }

          const newFs = { ...prev.fs };
          const item = { ...newFs[targetPath] };

          if (ownership.includes(":")) {
            const [owner, group] = ownership.split(":");
            if (owner) item.owner = owner;
            if (group) item.group = group;
          } else if (ownership.startsWith(":")) {
            item.group = ownership.substring(1);
          } else {
            item.owner = ownership;
          }

          newFs[targetPath] = item;
          output = `Đã đổi quyền sở hữu của ${file} thành ${item.owner}:${item.group}`;
          return { ...prev, fs: newFs };
        });
        break;
      }

      case "systemctl": {
        const action = args[0];
        const service = args[1];

        if (!action || !service) {
          output = "systemctl: thiếu tham số. Ví dụ: systemctl start httpd";
          status = "error";
          break;
        }

        setSystemState(prev => {
          if (prev.services[service] === undefined) {
            output = `Failed to start ${service}.service: Unit ${service}.service not found.`;
            return prev;
          }

          const newServices = { ...prev.services };
          const s = { ...newServices[service] };

          if (action === "start") {
            s.active = true;
            output = `Dịch vụ ${service} đã được khởi động.`;
          } else if (action === "stop") {
            s.active = false;
            output = `Dịch vụ ${service} đã được dừng.`;
          } else if (action === "restart") {
            s.active = true;
            output = `Dịch vụ ${service} đã được khởi động lại.`;
          } else if (action === "enable") {
            s.enabled = true;
            if (args.includes("--now")) s.active = true;
            output = `Created symlink /etc/systemd/system/multi-user.target.wants/${service}.service.`;
          } else if (action === "disable") {
            s.enabled = false;
            output = `Removed symlink /etc/systemd/system/multi-user.target.wants/${service}.service.`;
          } else if (action === "status") {
            output = `● ${service}.service - Simulated ${service} daemon
   Loaded: loaded (/usr/lib/systemd/system/${service}.service; ${s.enabled ? 'enabled' : 'disabled'}; vendor preset: disabled)
   Active: ${s.active ? 'active (running)' : 'inactive (dead)'} since Thu 2026-06-25; 1min ago`;
          }

          newServices[service] = s;
          return { ...prev, services: newServices };
        });
        break;
      }

      case "firewall-cmd": {
        if (args.includes("--reload")) {
          output = "success";
          break;
        }

        if (args.includes("--list-all")) {
          output = `public (active)
  target: default
  icmp-block-inversion: no
  interfaces: eth0
  sources: 
  services: ${systemState.firewallRules.join(' ')}
  ports: 
  protocols: 
  forward-ports: 
  source-ports: `;
          break;
        }

        const addServiceArg = args.find(a => a.startsWith("--add-service="));
        if (addServiceArg) {
          const service = addServiceArg.split("=")[1];
          const isPermanent = args.includes("--permanent");

          if (isPermanent) {
            setSystemState(prev => {
              const newRules = [...prev.firewallRules];
              if (!newRules.includes(service)) {
                newRules.push(service);
              }
              output = "success";
              return { ...prev, firewallRules: newRules };
            });
          } else {
            output = "Cảnh báo: Bạn đang thêm quy tắc không có '--permanent'. Quy tắc sẽ mất sau khi khởi động lại hoặc reload!";
          }
        } else {
          output = "Lệnh firewall-cmd không được hỗ trợ đầy đủ tham số trong giả lập.";
        }
        break;
      }

      case "setenforce": {
        const val = args[0];
        if (val === "1" || val.toLowerCase() === "enforcing") {
          setSystemState(prev => ({ ...prev, selinux: "Enforcing" }));
          output = "SELinux chế độ: Enforcing";
        } else if (val === "0" || val.toLowerCase() === "permissive") {
          setSystemState(prev => ({ ...prev, selinux: "Permissive" }));
          output = "SELinux chế độ: Permissive";
        } else {
          output = "setenforce: tham số không hợp lệ (1 hoặc 0)";
          status = "error";
        }
        break;
      }

      case "getenforce":
        output = systemState.selinux;
        break;

      default:
        output = `bash: ${cmd}: lệnh không tìm thấy trong trình giả lập này. Hãy xem hướng dẫn 'help'.`;
        status = "error";
    }

    setTerminalLogs(prev => [...prev, { type: status, text: output }]);
  };

  // --- KIỂM TRA TIẾN ĐỘ HOÀN THÀNH LAB ---
  const checkLabProgress = () => {
    let completedCount = 0;
    const taskStatus = selectedLab.validationRules.map((rule) => {
      const isPassed = rule.check(systemState);
      if (isPassed) completedCount++;
      return { desc: rule.desc, passed: isPassed };
    });

    const isAllPassed = completedCount === selectedLab.validationRules.length;
    
    const nextCompleted = {
      ...labCompleted,
      [selectedLab.id]: isAllPassed
    };
    setLabCompleted(nextCompleted);

    let nextPoints = { ...labPoints };
    if (isAllPassed) {
      nextPoints[selectedLab.id] = selectedLab.points;
      setLabPoints(nextPoints);
    }

    saveProgress(nextCompleted, nextPoints, quizScore);

    // Gửi log vào terminal báo kết quả chấm thi
    setTerminalLogs(prev => [
      ...prev,
      { type: 'info', text: `=== KẾT QUẢ CHẤM ĐIỂM BÀI LAB: ${selectedLab.title} ===` },
      ...taskStatus.map(t => ({
        type: t.passed ? 'success' : 'error',
        text: `${t.passed ? '✓ ĐẠT' : '✗ CHƯA ĐẠT'}: ${t.desc}`
      })),
      { type: 'info', text: `Tiến độ: ${completedCount}/${selectedLab.validationRules.length} nhiệm vụ hoàn thành.` }
    ]);
  };

  // Làm mới Lab hiện tại
  const resetLab = () => {
    setSystemState({
      currentDir: "/root",
      fs: {
        "/root": { type: "dir", owner: "root", group: "root", perms: "750" },
        "/opt": { type: "dir", owner: "root", group: "root", perms: "755" },
        "/etc": { type: "dir", owner: "root", group: "root", perms: "755" },
        "/etc/fstab": { type: "file", owner: "root", group: "root", perms: "644", content: "# root fstab config" }
      },
      users: [
        { name: "root", uid: 0, groups: ["root"], shell: "/bin/bash" },
        { name: "student", uid: 1000, groups: ["student", "wheel"], shell: "/bin/bash" }
      ],
      groups: ["root", "student", "wheel"],
      services: {
        "httpd": { active: false, enabled: false },
        "firewalld": { active: true, enabled: true },
        "sshd": { active: true, enabled: true }
      },
      firewallRules: ["ssh"],
      selinux: "Enforcing",
      commandHistory: []
    });
    setTerminalLogs([
      { type: 'info', text: `Đã khôi phục trạng thái ban đầu của hệ thống cho bài: ${selectedLab.title}` }
    ]);
  };

  // --- GEMINI API INTEGRATION FOR AI TUTOR ---
  const handleAskAI = async (e) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userMessage = aiInput.trim();
    setAiInput('');
    setAiLogs(prev => [...prev, { sender: 'user', text: userMessage }]);
    setAiLoading(true);

    const systemPrompt = `Bạn là một chuyên gia quản trị hệ thống Linux Red Hat cực kỳ giỏi, đang đóng vai trò là Trợ lý Học tập RHCSA (EX200) bằng tiếng Việt.
Hãy trả lời các câu hỏi của người dùng về:
1. Hướng dẫn chi tiết từng bước sử dụng các lệnh trong Red Hat Enterprise Linux.
2. Giải thích ý nghĩa của các thông số kỹ thuật (SELinux, LVM, Firewall, Sudoers...).
3. Sửa lỗi Linux khi cấu hình sai.
Hãy luôn trả lời chi tiết, chuyên nghiệp, sử dụng cấu trúc markdown rõ ràng, kèm ví dụ thực tiễn để thí sinh dễ học thuộc lòng và áp dụng thực hành trong kỳ thi RHCSA thật.`;

    let retries = 5;
    let delay = 1000;
    let success = false;
    let aiResponseText = "";

    while (retries > 0 && !success) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: userMessage }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] }
          })
        });

        if (!response.ok) throw new Error("API Call failed");

        const result = await response.json();
        aiResponseText = result.candidates?.[0]?.content?.parts?.[0]?.text || "Không nhận được phản hồi từ AI.";
        success = true;
      } catch (error) {
        retries--;
        if (retries === 0) {
          aiResponseText = "Rất tiếc, kết nối đến Trợ lý AI đang bị gián đoạn. Hãy thử lại sau ít giây nhé!";
        } else {
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2;
        }
      }
    }

    setAiLogs(prev => [...prev, { sender: 'ai', text: aiResponseText }]);
    setAiLoading(false);
  };

  // --- QUIZ ENGINE FUNCTIONS ---
  const handleQuizAnswer = (optionIdx) => {
    if (quizSubmitted) return;
    setSelectedOption(optionIdx);
  };

  const submitQuizAnswer = () => {
    if (selectedOption === null || quizSubmitted) return;
    setQuizSubmitted(true);
    let nextScore = quizScore;
    if (selectedOption === QUIZ_QUESTIONS[currentQuizIndex].answer) {
      nextScore = quizScore + 1;
      setQuizScore(nextScore);
    }
    saveProgress(labCompleted, labPoints, nextScore);
  };

  const nextQuizQuestion = () => {
    setSelectedOption(null);
    setQuizSubmitted(false);
    if (currentQuizIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const restartQuiz = () => {
    setQuizScore(0);
    setCurrentQuizIndex(0);
    setSelectedOption(null);
    setQuizSubmitted(false);
    setQuizFinished(false);
    saveProgress(labCompleted, labPoints, 0);
  };

  const totalLabPointsEarned = Object.values(labPoints).reduce((sum, p) => sum + p, 0);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* HEADER BAR */}
      <header className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex flex-wrap justify-between items-center gap-4 sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-3">
          <div className="bg-red-600 p-2 rounded-lg text-white font-bold tracking-wider flex items-center gap-2">
            <span className="text-xl">🎩</span>
            <span className="text-sm font-black uppercase">RHCSA</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              EX200 Academy <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">V9.0</span>
            </h1>
            <p className="text-xs text-slate-400">Nền tảng luyện thi chứng chỉ Quản trị hệ thống Red Hat</p>
          </div>
        </div>

        {/* TOP STATUS */}
        <div className="flex items-center gap-6 text-sm">
          <div className="hidden md:flex items-center gap-2 text-slate-300">
            <Award className="text-yellow-500 w-4 h-4" />
            <span>Điểm thực hành: <strong className="text-yellow-400">{totalLabPointsEarned} / 45</strong></span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-slate-300">
            <BookMarked className="text-blue-400 w-4 h-4" />
            <span>Trắc nghiệm: <strong className="text-blue-400">{quizScore} / {QUIZ_QUESTIONS.length}</strong></span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row">
        {/* NAVIGATION SIDEBAR */}
        <aside className="w-full md:w-64 bg-slate-950/80 p-4 border-r border-slate-800 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-visible">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all w-full min-w-[140px] ${activeTab === 'dashboard' ? 'bg-red-600 text-white shadow-lg shadow-red-600/10' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}
          >
            <Cpu className="w-5 h-5 flex-shrink-0" />
            <span>Tổng quan</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('theory')}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all w-full min-w-[140px] ${activeTab === 'theory' ? 'bg-red-600 text-white shadow-lg shadow-red-600/10' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}
          >
            <BookOpen className="w-5 h-5 flex-shrink-0" />
            <span>Lý thuyết</span>
          </button>

          <button 
            onClick={() => setActiveTab('labs')}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all w-full min-w-[140px] ${activeTab === 'labs' ? 'bg-red-600 text-white shadow-lg shadow-red-600/10' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}
          >
            <TerminalIcon className="w-5 h-5 flex-shrink-0" />
            <span>Thực hành Lab</span>
          </button>

          <button 
            onClick={() => setActiveTab('quiz')}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all w-full min-w-[140px] ${activeTab === 'quiz' ? 'bg-red-600 text-white shadow-lg shadow-red-600/10' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}
          >
            <HelpCircle className="w-5 h-5 flex-shrink-0" />
            <span>Luyện Trắc nghiệm</span>
          </button>

          <button 
            onClick={() => setActiveTab('ai-tutor')}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all w-full min-w-[140px] ${activeTab === 'ai-tutor' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/20' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}
          >
            <Sparkles className="w-5 h-5 flex-shrink-0 text-yellow-300" />
            <span>Hỏi đáp AI Tutor</span>
          </button>
        </aside>

        {/* MAIN DISPLAY AREA */}
        <main className="flex-1 p-6 overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 space-y-4">
              <RotateCw className="animate-spin text-red-500" size={32} />
              <p className="text-xs text-slate-400">Đang đồng bộ tiến trình học RHCSA từ Supabase...</p>
            </div>
          ) : (
            <>
              {/* TAB 1: DASHBOARD */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6 max-w-5xl">
                  <div className="bg-gradient-to-r from-red-950/40 via-slate-900 to-slate-900 p-8 rounded-2xl border border-red-500/20 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/5 rounded-full blur-3xl"></div>
                    <h2 className="text-2xl md:text-3xl font-black text-white mb-2">Trở thành Red Hat Certified System Administrator!</h2>
                    <p className="text-slate-300 max-w-2xl mb-6">
                      Chào mừng bạn đến với lộ trình tự học và luyện thi RHCSA EX200 chất lượng cao. Nền tảng này tích hợp sẵn tài liệu lý thuyết trực quan, các bài thi trắc nghiệm và một thiết bị giả lập Terminal Linux mạnh mẽ để bạn rèn luyện phản xạ gõ lệnh như đang ngồi trong phòng thi thực tế.
                    </p>
                    <div className="flex flex-wrap gap-4">
                      <button onClick={() => setActiveTab('labs')} className="px-5 py-2.5 bg-red-600 hover:bg-red-700 font-semibold rounded-lg text-sm flex items-center gap-2 transition-all shadow-md">
                        <Play className="w-4 h-4 fill-current" /> Vào Thực Hành Ngay
                      </button>
                      <button onClick={() => setActiveTab('theory')} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 font-semibold rounded-lg text-sm text-slate-300 transition-all border border-slate-700">
                        Đọc giáo trình lý thuyết
                      </button>
                    </div>
                  </div>

                  {/* OVERVIEW STATS GRID */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-950/50 p-6 rounded-xl border border-slate-800 flex items-center gap-4">
                      <div className="p-4 rounded-lg bg-emerald-500/10 text-emerald-400">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Tiến trình thực hành</h3>
                        <p className="text-2xl font-bold text-white mt-1">
                          {Object.keys(labCompleted).filter(k => labCompleted[k]).length} / {LAB_SCENARIOS.length} Bài Lab
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-950/50 p-6 rounded-xl border border-slate-800 flex items-center gap-4">
                      <div className="p-4 rounded-lg bg-blue-500/10 text-blue-400">
                        <Award className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Tổng điểm tích lũy</h3>
                        <p className="text-2xl font-bold text-white mt-1">
                          {totalLabPointsEarned} / 45 điểm
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-950/50 p-6 rounded-xl border border-slate-800 flex items-center gap-4">
                      <div className="p-4 rounded-lg bg-purple-500/10 text-purple-400">
                        <Sparkles className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Tình trạng AI Tutor</h3>
                        <p className="text-2xl font-bold text-emerald-400 mt-1">Sẵn sàng (2.5 Flash)</p>
                      </div>
                    </div>
                  </div>

                  {/* ROADMAP SECTION */}
                  <div className="bg-slate-950/30 p-6 rounded-xl border border-slate-800">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <ChevronRight className="w-5 h-5 text-red-500" /> Cấu trúc Kỳ thi RHCSA (EX200)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300">
                      <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-800/80">
                        <h4 className="font-bold text-red-400 mb-2">📋 Thông tin cơ bản</h4>
                        <ul className="list-disc list-inside space-y-1.5 text-slate-300">
                          <li>Thời gian làm bài: <strong>3 tiếng (180 phút)</strong></li>
                          <li>Hình thức: <strong>Thực hành 100%</strong> trên máy ảo thật</li>
                          <li>Điểm đạt (Pass): <strong>210 / 300 điểm</strong></li>
                          <li>Yêu cầu: Không được phép sử dụng internet ngoài tài liệu hướng dẫn cục bộ (man pages).</li>
                        </ul>
                      </div>

                      <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-800/80">
                        <h4 className="font-bold text-red-400 mb-2">🎯 Lưu ý sống còn khi đi thi</h4>
                        <ul className="list-disc list-inside space-y-1.5 text-slate-300">
                          <li><strong>Luôn kiểm tra cấu hình tự động mount (fstab)</strong> bằng lệnh `mount -a`. Nếu sai, máy chủ sẽ bị treo khi khởi động lại và bạn sẽ bị 0 điểm.</li>
                          <li><strong>Đặt mật khẩu root mới</strong> ngay khi bắt đầu làm bài bằng cách truy cập chế độ khôi phục (rd.break).</li>
                          <li>Mọi cấu hình dịch vụ, phân vùng, firewall đều phải được lưu vĩnh viễn (survive after reboot).</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-between items-center text-xs">
                    <button 
                      onClick={async () => {
                        setLabCompleted({});
                        setLabPoints({});
                        setQuizScore(0);
                        await saveProgress({}, {}, 0);
                      }}
                      className="text-slate-500 hover:text-red-400 flex items-center gap-1.5 transition-colors"
                    >
                      <RotateCw className="w-3.5 h-3.5" /> Xóa dữ liệu học tập và đặt lại từ đầu
                    </button>
                    <span className="text-slate-500 italic">Dữ liệu được lưu trữ trực tiếp trên Supabase</span>
                  </div>
                </div>
              )}

              {/* TAB 2: THEORY HUB */}
              {activeTab === 'theory' && (
                <div className="space-y-6 max-w-5xl">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-black text-white">Giáo trình Lý thuyết EX200</h2>
                      <p className="text-slate-400 text-sm">Học lý thuyết cốt lõi để chuẩn bị kiến thức nền tảng trước khi làm Lab.</p>
                    </div>
                    <div className="relative w-full md:w-80">
                      <Search className="absolute left-3 top-2.5 text-slate-500 w-4 h-4" />
                      <input 
                        type="text" 
                        placeholder="Tìm chủ đề lý thuyết..."
                        value={theorySearch}
                        onChange={(e) => setTheorySearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm text-slate-200"
                      />
                    </div>
                  </div>

                  {/* THEORY MODULES ACCORDION */}
                  <div className="space-y-4">
                    {THEORY_MODULES.filter(m => 
                      m.title.toLowerCase().includes(theorySearch.toLowerCase()) ||
                      m.description.toLowerCase().includes(theorySearch.toLowerCase()) ||
                      m.topics.some(t => t.title.toLowerCase().includes(theorySearch.toLowerCase()))
                    ).map((mod) => {
                      const IconComp = mod.icon;
                      const isExpanded = expandedModule === mod.id;
                      
                      return (
                        <div key={mod.id} className="bg-slate-950/40 rounded-xl border border-slate-800 overflow-hidden transition-all">
                          <button 
                            onClick={() => setExpandedModule(isExpanded ? null : mod.id)}
                            className="w-full p-5 flex items-center justify-between hover:bg-slate-900/50 transition-all text-left"
                          >
                            <div className="flex items-center gap-4">
                              <div className="p-3 rounded-lg bg-red-600/10 text-red-500">
                                <IconComp className="w-6 h-6" />
                              </div>
                              <div>
                                <h3 className="text-lg font-bold text-white">{mod.title}</h3>
                                <p className="text-slate-400 text-xs mt-0.5">{mod.description}</p>
                              </div>
                            </div>
                            <ChevronRight className={`w-5 h-5 text-slate-500 transition-transform ${isExpanded ? 'rotate-90 text-red-500' : ''}`} />
                          </button>

                          {isExpanded && (
                            <div className="border-t border-slate-800 bg-slate-900/20 p-6 space-y-6">
                              {mod.topics.map((topic, index) => (
                                <div key={index} className="space-y-2">
                                  <h4 className="text-md font-bold text-red-400 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                    {topic.title}
                                  </h4>
                                  <pre className="bg-slate-950 p-4 rounded-lg text-sm text-slate-300 font-mono overflow-x-auto border border-slate-800 whitespace-pre-wrap leading-relaxed">
                                    {topic.content}
                                  </pre>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: HANDS-ON LABS */}
              {activeTab === 'labs' && (
                <div className="flex flex-col xl:flex-row gap-6 max-w-[1600px] h-[calc(100vh-140px)]">
                  <div className="w-full xl:w-[450px] flex flex-col gap-4 overflow-y-auto pr-2">
                    <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                      <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold block">Lựa chọn bài Lab Thực hành</label>
                      <select 
                        value={selectedLab.id}
                        onChange={(e) => {
                          const lab = LAB_SCENARIOS.find(l => l.id === e.target.value);
                          if (lab) setSelectedLab(lab);
                        }}
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                      >
                        {LAB_SCENARIOS.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.title} ({l.difficulty})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 flex-1 flex flex-col gap-4">
                      <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                        <div>
                          <h3 className="font-bold text-lg text-white">{selectedLab.title}</h3>
                          <p className="text-xs text-slate-400 mt-1">Độ khó: <span className="text-yellow-400 font-semibold">{selectedLab.difficulty}</span> | Điểm: <span className="text-emerald-400 font-bold">+{selectedLab.points}</span></p>
                        </div>
                        {labCompleted[selectedLab.id] && (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> HOÀN THÀNH
                          </span>
                        )}
                      </div>

                      <div className="space-y-3 flex-1 overflow-y-auto">
                        <p className="text-sm text-slate-300 italic">"{selectedLab.objective}"</p>
                        
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-red-400">Các yêu cầu bài Lab:</h4>
                          <ol className="space-y-2.5">
                            {selectedLab.tasks.map((task, idx) => (
                              <li key={idx} className="flex items-start gap-3 text-sm text-slate-300 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/50">
                                <span className="bg-red-500/10 text-red-400 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{idx+1}</span>
                                <span>{task}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div className="mt-4 p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                          <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4 text-blue-400" /> Gợi ý đáp án nhanh:
                          </h5>
                          <ul className="list-disc list-inside space-y-1 text-xs text-slate-400">
                            {selectedLab.hints.map((hint, idx) => (
                              <li key={idx} className="font-mono bg-slate-950 p-1 rounded my-1 text-slate-300">{hint}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800">
                        <button 
                          onClick={resetLab}
                          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 border border-slate-800 transition-all"
                        >
                          <RotateCw className="w-4 h-4" /> Làm lại Lab
                        </button>
                        <button 
                          onClick={checkLabProgress}
                          className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-600/15"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Chấm điểm Lab
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Terminal Emulator */}
                  <div className="flex-1 bg-slate-955 rounded-xl border border-slate-800 flex flex-col overflow-hidden h-full shadow-2xl">
                    <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1.5">
                          <div className="w-3 h-3 rounded-full bg-red-500"></div>
                          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                          <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        </div>
                        <span className="text-xs text-slate-400 font-mono ml-2">root@localhost: {systemState.currentDir}</span>
                      </div>
                      <span className="text-xs bg-slate-880 text-slate-400 px-2 py-1 rounded font-mono">Terminal giả lập</span>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto font-mono text-sm space-y-2.5 bg-slate-950 selection:bg-red-500/30">
                      {terminalLogs.map((log, index) => {
                        if (log.type === 'cmd') {
                          return <div key={index} className="text-slate-200 font-bold">{log.text}</div>;
                        } else if (log.type === 'error') {
                          return <div key={index} className="text-red-400 bg-red-950/20 p-2 rounded border border-red-900/30 whitespace-pre-wrap">{log.text}</div>;
                        } else if (log.type === 'success') {
                          return <div key={index} className="text-emerald-400 bg-emerald-950/20 p-2 rounded border border-emerald-900/30 whitespace-pre-wrap">{log.text}</div>;
                        } else if (log.type === 'info') {
                          return <div key={index} className="text-blue-400 bg-blue-950/20 p-2 rounded border border-blue-900/30 whitespace-pre-wrap">{log.text}</div>;
                        }
                        return <div key={index} className="text-slate-300 whitespace-pre-wrap">{log.text}</div>;
                      })}
                      <div ref={terminalEndRef} />
                    </div>

                    <form onSubmit={handleCommandSubmit} className="bg-slate-900 p-3 border-t border-slate-800 flex items-center gap-2">
                      <span className="font-mono text-red-500 font-bold ml-2">#</span>
                      <input 
                        type="text"
                        value={terminalInput}
                        onChange={(e) => setTerminalInput(e.target.value)}
                        placeholder="Nhập lệnh Linux và nhấn Enter... (ví dụ: 'groupadd admin_group')"
                        className="flex-1 bg-transparent border-none outline-none font-mono text-slate-200 text-sm focus:ring-0 placeholder:text-slate-600"
                        autoFocus
                      />
                      <button type="submit" className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 4: QUIZ ENGINE */}
              {activeTab === 'quiz' && (
                <div className="max-w-3xl mx-auto space-y-6">
                  <div className="bg-slate-950/40 p-6 rounded-xl border border-slate-800">
                    <h2 className="text-xl font-bold text-white mb-1">Học phần Trắc nghiệm Lý thuyết & Tình huống</h2>
                    <p className="text-slate-400 text-sm">Các câu hỏi đa dạng bám sát khung nội dung đề thi của Red Hat.</p>
                  </div>

                  {!quizFinished ? (
                    <div className="bg-slate-955 p-6 rounded-xl border border-slate-800 space-y-6 shadow-xl">
                      <div className="flex justify-between items-center text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-3">
                        <span>Câu hỏi {currentQuizIndex + 1} / {QUIZ_QUESTIONS.length}</span>
                        <span>Phần: <strong className="text-red-400">{QUIZ_QUESTIONS[currentQuizIndex].category}</strong></span>
                      </div>

                      <h3 className="text-lg font-bold text-white leading-relaxed">
                        {QUIZ_QUESTIONS[currentQuizIndex].question}
                      </h3>

                      <div className="space-y-3">
                        {QUIZ_QUESTIONS[currentQuizIndex].options.map((option, idx) => {
                          let btnStyle = "border-slate-800 bg-slate-900/50 text-slate-300 hover:bg-slate-800";
                          
                          if (selectedOption === idx) {
                            btnStyle = "border-red-500 bg-red-950/20 text-red-300 font-semibold";
                          }
                          
                          if (quizSubmitted) {
                            if (idx === QUIZ_QUESTIONS[currentQuizIndex].answer) {
                              btnStyle = "border-emerald-500 bg-emerald-950/30 text-emerald-300 font-bold";
                            } else if (selectedOption === idx) {
                              btnStyle = "border-red-500 bg-red-950/30 text-red-300 line-through";
                            } else {
                              btnStyle = "border-slate-800 bg-slate-900/20 text-slate-500 cursor-not-allowed";
                            }
                          }

                          return (
                            <button
                              key={idx}
                              onClick={() => handleQuizAnswer(idx)}
                              disabled={quizSubmitted}
                              className={`w-full p-4 rounded-xl border text-left text-sm transition-all flex justify-between items-center ${btnStyle}`}
                            >
                              <span>{option}</span>
                              {quizSubmitted && idx === QUIZ_QUESTIONS[currentQuizIndex].answer && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                              )}
                              {quizSubmitted && selectedOption === idx && idx !== QUIZ_QUESTIONS[currentQuizIndex].answer && (
                                <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-4 bg-blue-950/10 rounded-lg border border-blue-900/30 space-y-2">
                          <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4" /> Giải thích đáp án:
                          </h4>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {QUIZ_QUESTIONS[currentQuizIndex].explanation}
                          </p>
                        </div>
                      )}

                      <div className="flex justify-end pt-3">
                        {!quizSubmitted ? (
                          <button
                            onClick={submitQuizAnswer}
                            disabled={selectedOption === null}
                            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm transition-all disabled:opacity-50 shadow-lg shadow-red-600/10"
                          >
                            Nộp câu trả lời
                          </button>
                        ) : (
                          <button
                            onClick={nextQuizQuestion}
                            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold text-sm transition-all flex items-center gap-2"
                          >
                            {currentQuizIndex < QUIZ_QUESTIONS.length - 1 ? 'Câu tiếp theo' : 'Hoàn thành bài thi'} 
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-950/80 p-8 rounded-xl border border-slate-800 text-center space-y-6 shadow-2xl">
                      <div className="w-16 h-16 bg-red-600/10 text-red-500 rounded-full flex items-center justify-center mx-auto border border-red-500/20">
                        <Award className="w-8 h-8" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-black text-white">Chúc mừng bạn đã hoàn thành!</h3>
                        <p className="text-slate-400 text-sm">Điểm số trắc nghiệm của bạn đạt được là:</p>
                        <div className="text-5xl font-black text-red-500 mt-2">
                          {quizScore} <span className="text-lg text-slate-500">/ {QUIZ_QUESTIONS.length}</span>
                        </div>
                      </div>
                      <button
                        onClick={restartQuiz}
                        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-sm transition-all inline-flex items-center gap-2"
                      >
                        <RotateCw className="w-4 h-4" /> Luyện lại từ đầu
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: AI TUTOR */}
              {activeTab === 'ai-tutor' && (
                <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
                  <div className="bg-slate-900/80 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg">
                        <Sparkles className="w-5 h-5 text-yellow-305" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-md">Trợ lý Học tập AI EX200</h3>
                        <p className="text-xs text-slate-400">Powered by Gemini 2.5 Flash</p>
                      </div>
                    </div>
                    <span className="text-xs bg-purple-950/30 text-purple-400 border border-purple-900/40 px-3 py-1 rounded-full font-semibold">Tự động hóa giáo án</span>
                  </div>

                  <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-950">
                    {aiLogs.map((log, index) => (
                      <div key={index} className={`flex ${log.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed ${
                          log.sender === 'user' 
                            ? 'bg-purple-600 text-white rounded-tr-none' 
                            : 'bg-slate-900/80 text-slate-200 border border-slate-850 rounded-tl-none space-y-2'
                        }`}>
                          {log.sender === 'ai' ? (
                            <div className="prose prose-invert max-w-none text-slate-300 whitespace-pre-wrap">
                              {log.text}
                            </div>
                          ) : (
                            <p>{log.text}</p>
                          )}
                        </div>
                      </div>
                    ))}
                    {aiLoading && (
                      <div className="flex justify-start">
                        <div className="bg-slate-900 text-slate-400 border border-slate-850 rounded-2xl rounded-tl-none p-4 text-sm flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce"></span>
                          <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce delay-100"></span>
                          <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce delay-200"></span>
                          <span>AI đang suy nghĩ và gõ lệnh hướng dẫn...</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleAskAI} className="p-4 bg-slate-900/60 border-t border-slate-800 flex gap-3">
                    <input 
                      type="text"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      placeholder="Hỏi về lệnh chmod, cách cấu hình SELinux, LVM..."
                      className="flex-1 px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 text-sm text-slate-200"
                    />
                    <button 
                      type="submit" 
                      disabled={aiLoading}
                      className="px-5 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-purple-600/10 disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" /> Gửi
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* FOOTER BAR */}
      <footer className="bg-slate-950 border-t border-slate-850 px-6 py-4 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4 mt-auto">
        <p>© 2026 EX200 Red Hat Academy. Học và thực hành tương tác trực tiếp.</p>
        <div className="flex items-center gap-4">
          <a href="https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam" target="_blank" rel="noreferrer" className="hover:text-red-400 transition-colors">Trang chủ Red Hat EX200</a>
          <span>•</span>
          <span>Dùng Linux Shell ảo trực tuyến bảo mật</span>
        </div>
      </footer>
    </div>
  );
}
