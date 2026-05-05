import SwiftUI

struct ContentView: View {
    @StateObject private var networkManager = NetworkManager.shared
    @State private var selectedTab = 0
    
    var body: some View {
        TabView(selection: $selectedTab) {
            if networkManager.isLoggedIn {
                if let user = networkManager.currentUser, user.isAdmin {
                    AdminView()
                        .tabItem {
                            Label("管理", systemImage: "gear")
                        }
                        .tag(0)
                    
                    PredictionView()
                        .tabItem {
                            Label("预测", systemImage: "sparkles")
                        }
                        .tag(1)
                    
                    HistoryView()
                        .tabItem {
                            Label("历史", systemImage: "clock")
                        }
                        .tag(2)
                } else {
                    PredictionView()
                        .tabItem {
                            Label("预测", systemImage: "sparkles")
                        }
                        .tag(0)
                    
                    HistoryView()
                        .tabItem {
                            Label("历史", systemImage: "clock")
                        }
                        .tag(1)
                    
                    RechargeView()
                        .tabItem {
                            Label("充值", systemImage: "creditcard")
                        }
                        .tag(2)
                }
            } else {
                LoginView()
                    .tabItem {
                        Label("登录", systemImage: "person")
                    }
                    .tag(0)
                
                RegisterView()
                    .tabItem {
                        Label("注册", systemImage: "person.badge.plus")
                    }
                    .tag(1)
                
                EmergencyTestView()
                    .tabItem {
                        Label("紧急测试", systemImage: "bolt")
                    }
                    .tag(2)
            }
        }
        .frame(minWidth: 900, minHeight: 600)
    }
}

struct LoginView: View {
    @State private var loginId = ""
    @State private var password = ""
    @State private var errorMessage = ""
    @State private var isLoading = false
    
    var body: some View {
        VStack(spacing: 20) {
            Text("极速预测（马前刻）")
                .font(.largeTitle)
                .fontWeight(.bold)
            
            Text("万事不决，问大鱼")
                .font(.subheadline)
                .foregroundColor(.secondary)
            
            VStack(alignment: .leading, spacing: 10) {
                Text("用户名/手机号")
                    .font(.headline)
                TextField("请输入用户名或手机号", text: $loginId)
                    .textFieldStyle(.roundedBorder)
                    .frame(width: 300)
                
                Text("密码")
                    .font(.headline)
                SecureField("请输入密码", text: $password)
                    .textFieldStyle(.roundedBorder)
                    .frame(width: 300)
            }
            .padding()
            
            if !errorMessage.isEmpty {
                Text(errorMessage)
                    .foregroundColor(.red)
                    .font(.caption)
            }
            
            Button(action: login) {
                if isLoading {
                    ProgressView()
                        .progressViewStyle(.circular)
                } else {
                    Text("登录")
                        .frame(width: 200)
                }
            }
            .buttonStyle(.borderedProminent)
            .disabled(loginId.isEmpty || password.isEmpty || isLoading)
            
            Text("管理员账号：admin，密码：admin123")
                .font(.caption)
                .foregroundColor(.secondary)
        }
        .padding()
    }
    
    private func login() {
        isLoading = true
        errorMessage = ""
        
        NetworkManager.shared.login(loginId: loginId, password: password) { result in
            isLoading = false
            switch result {
            case .success:
                break
            case .failure(let error):
                errorMessage = error.localizedDescription
            }
        }
    }
}

struct RegisterView: View {
    @State private var username = ""
    @State private var phone = ""
    @State private var password = ""
    @State private var confirmPassword = ""
    @State private var errorMessage = ""
    @State private var successMessage = ""
    @State private var isLoading = false
    
    var body: some View {
        VStack(spacing: 20) {
            Text("注册新账号")
                .font(.title)
                .fontWeight(.bold)
            
            VStack(alignment: .leading, spacing: 10) {
                Text("用户名")
                    .font(.headline)
                TextField("至少2个字符", text: $username)
                    .textFieldStyle(.roundedBorder)
                    .frame(width: 300)
                
                Text("手机号")
                    .font(.headline)
                TextField("请输入11位手机号", text: $phone)
                    .textFieldStyle(.roundedBorder)
                    .frame(width: 300)
                
                Text("密码")
                    .font(.headline)
                SecureField("至少6个字符", text: $password)
                    .textFieldStyle(.roundedBorder)
                    .frame(width: 300)
                
                Text("确认密码")
                    .font(.headline)
                SecureField("再次输入密码", text: $confirmPassword)
                    .textFieldStyle(.roundedBorder)
                    .frame(width: 300)
            }
            .padding()
            
            if !errorMessage.isEmpty {
                Text(errorMessage)
                    .foregroundColor(.red)
                    .font(.caption)
            }
            
            if !successMessage.isEmpty {
                Text(successMessage)
                    .foregroundColor(.green)
                    .font(.caption)
            }
            
            Button(action: register) {
                if isLoading {
                    ProgressView()
                        .progressViewStyle(.circular)
                } else {
                    Text("注册")
                        .frame(width: 200)
                }
            }
            .buttonStyle(.borderedProminent)
            .disabled(username.count < 2 || phone.count != 11 || password.count < 6 || password != confirmPassword || isLoading)
        }
        .padding()
    }
    
    private func register() {
        isLoading = true
        errorMessage = ""
        successMessage = ""
        
        NetworkManager.shared.register(username: username, phone: phone, password: password) { result in
            isLoading = false
            switch result {
            case .success:
                successMessage = "注册成功！"
            case .failure(let error):
                errorMessage = error.localizedDescription
            }
        }
    }
}

struct PredictionView: View {
    @State private var question = ""
    @State private var result: PredictionResult?
    @State private var isLoading = false
    @State private var errorMessage = ""
    
    var body: some View {
        ScrollView {
            VStack(spacing: 20) {
                if let user = NetworkManager.shared.currentUser {
                    VStack {
                        Text("当前用户：\(user.username)")
                            .font(.headline)
                        Text("免费次数：\(user.usage.remainingFree)/\(user.usage.freeLimit) | 付费次数：\(user.usage.paidCredits)")
                            .font(.caption)
                            .foregroundColor(.secondary)
                    }
                    .padding()
                }
                
                Text("请输入你要判断的事情")
                    .font(.headline)
                
                TextEditor(text: $question)
                    .frame(height: 120)
                    .border(Color.gray.opacity(0.3))
                    .padding(.horizontal)
                
                Button(action: predict) {
                    if isLoading {
                        ProgressView()
                            .progressViewStyle(.circular)
                    } else {
                        Text("开始判断")
                            .frame(width: 200)
                    }
                }
                .buttonStyle(.borderedProminent)
                .disabled(question.isEmpty || isLoading)
                
                if let result = result {
                    VStack(alignment: .leading, spacing: 10) {
                        if let terms = result.meta?.terms {
                            HStack {
                                ForEach(terms.indices, id: \.self) { index in
                                    VStack {
                                        Text(index == 0 ? "前期" : index == 1 ? "中期" : "后期")
                                            .font(.caption)
                                            .foregroundColor(.secondary)
                                        Text(terms[index])
                                            .font(.title2)
                                            .fontWeight(.bold)
                                    }
                                    .padding()
                                    .background(Color.gray.opacity(0.1))
                                    .cornerRadius(10)
                                }
                            }
                        }
                        
                        Text(result.result ?? "")
                            .padding()
                        
                        if let meta = result.meta {
                            Text("模型：\(meta.model ?? "") | 公历：\(meta.gregorianTime ?? "") | 农历：\(meta.lunar ?? "") | \(meta.shiChen ?? "")")
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                    }
                    .padding()
                    .background(Color.gray.opacity(0.05))
                    .cornerRadius(10)
                    .padding()
                }
                
                if !errorMessage.isEmpty {
                    Text(errorMessage)
                        .foregroundColor(.red)
                        .font(.caption)
                }
            }
            .padding()
        }
    }
    
    private func predict() {
        isLoading = true
        errorMessage = ""
        
        NetworkManager.shared.predict(question: question) { result in
            isLoading = false
            switch result {
            case .success(let response):
                self.result = response
            case .failure(let error):
                errorMessage = error.localizedDescription
            }
        }
    }
}

struct HistoryView: View {
    @State private var historyItems: [HistoryItem] = []
    @State private var isLoading = false
    
    var body: some View {
        VStack {
            Text("历史记录")
                .font(.title)
                .fontWeight(.bold)
            
            if isLoading {
                ProgressView()
            } else if historyItems.isEmpty {
                Text("暂无历史记录")
                    .foregroundColor(.secondary)
            } else {
                List(historyItems) { item in
                    VStack(alignment: .leading, spacing: 5) {
                        Text(item.gregorianTime ?? item.time)
                            .font(.caption)
                            .foregroundColor(.secondary)
                        
                        Text("问：\(item.question)")
                            .font(.headline)
                        
                        Text(item.result)
                            .font(.body)
                            .lineLimit(5)
                    }
                    .padding(.vertical, 5)
                }
            }
        }
        .onAppear {
            fetchHistory()
        }
    }
    
    private func fetchHistory() {
        isLoading = true
        NetworkManager.shared.fetchHistory { result in
            isLoading = false
            switch result {
            case .success(let items):
                historyItems = items
            case .failure:
                break
            }
        }
    }
}

struct RechargeView: View {
    let packages = [
        Package(id: 1, name: "10次体验包", credits: 10, price: 19.9),
        Package(id: 2, name: "50次基础包", credits: 50, price: 79.9),
        Package(id: 3, name: "200次高级包", credits: 200, price: 299.9),
        Package(id: 4, name: "无限年卡", credits: 99999, price: 999.9)
    ]
    
    var body: some View {
        VStack(spacing: 20) {
            Text("充值套餐")
                .font(.title)
                .fontWeight(.bold)
            
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 20) {
                ForEach(packages) { pkg in
                    VStack {
                        Text(pkg.name)
                            .font(.headline)
                        Text("\(pkg.credits)次")
                            .font(.title2)
                            .fontWeight(.bold)
                        Text("¥\(pkg.price)")
                            .foregroundColor(.blue)
                    }
                    .padding()
                    .frame(maxWidth: .infinity)
                    .background(Color.gray.opacity(0.1))
                    .cornerRadius(10)
                }
            }
            .padding()
            
            VStack {
                Text("联系方式")
                    .font(.headline)
                Text("请添加客服微信：your_wechat_id")
                Text("或发送邮件至：support@example.com")
                Text("备注您的用户名和选择的套餐，我们将尽快为您充值。")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            .padding()
        }
        .padding()
    }
}

struct EmergencyTestView: View {
    @State private var question = ""
    @State private var result: PredictionResult?
    @State private var isLoading = false
    @State private var errorMessage = ""
    
    var body: some View {
        VStack(spacing: 20) {
            HStack {
                Text("🚨 紧急测试")
                    .font(.title)
                    .fontWeight(.bold)
                Text("每日限1次")
                    .font(.caption)
                    .padding(5)
                    .background(Color.red.opacity(0.2))
                    .cornerRadius(5)
            }
            
            Text("遇到紧急事件？无需登录即可快速测试一次。")
                .foregroundColor(.secondary)
            
            TextEditor(text: $question)
                .frame(height: 120)
                .border(Color.gray.opacity(0.3))
                .padding(.horizontal)
            
            Button(action: emergencyPredict) {
                if isLoading {
                    ProgressView()
                        .progressViewStyle(.circular)
                } else {
                    Text("紧急测试")
                        .frame(width: 200)
                }
            }
            .buttonStyle(.borderedProminent)
            .disabled(question.isEmpty || isLoading)
            
            if let result = result {
                VStack(alignment: .leading, spacing: 10) {
                    Text(result.result ?? "")
                        .padding()
                }
                .padding()
                .background(Color.gray.opacity(0.05))
                .cornerRadius(10)
            }
            
            if !errorMessage.isEmpty {
                Text(errorMessage)
                    .foregroundColor(.red)
            }
            
            Text("提示：紧急测试每天仅限1次，登录可获得更多次数。")
                .font(.caption)
                .foregroundColor(.secondary)
        }
        .padding()
    }
    
    private func emergencyPredict() {
        isLoading = true
        errorMessage = ""
        
        guard let url = URL(string: "http://127.0.0.1:8808/api/emergency-predict") else { return }
        
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        let body: [String: String] = ["question": question]
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)
        
        URLSession.shared.dataTask(with: request) { data, response, error in
            DispatchQueue.main.async {
                isLoading = false
                if let error = error {
                    errorMessage = error.localizedDescription
                    return
                }
                if let data = data {
                    do {
                        let result = try JSONDecoder().decode(PredictionResult.self, from: data)
                        self.result = result
                    } catch {
                        errorMessage = "解析失败"
                    }
                }
            }
        }.resume()
    }
}

struct AdminView: View {
    var body: some View {
        VStack {
            Text("管理员面板")
                .font(.title)
                .fontWeight(.bold)
            
            Text("功能开发中...")
                .foregroundColor(.secondary)
        }
        .padding()
    }
}

#Preview {
    ContentView()
}
