import Foundation

struct User: Codable {
    let id: String
    let username: String
    let phone: String?
    let isAdmin: Bool
    let usage: Usage
    let createdAt: String?
    let lastLogin: String?
}

struct Usage: Codable {
    let freeLimit: Int
    let freeUsed: Int
    let remainingFree: Int
    let paidCredits: Int
    let totalPredictions: Int
    let canPredict: Bool
}

struct PredictionResult: Codable {
    let ok: Bool?
    let question: String?
    let result: String?
    let meta: PredictionMeta?
    let usage: Usage?
    let error: String?
}

struct PredictionMeta: Codable {
    let model: String?
    let time: String?
    let gregorianTime: String?
    let tz: String?
    let lunar: String?
    let shiChen: String?
    let terms: [String]?
    let termMetas: [String]?
}

struct HistoryItem: Codable, Identifiable {
    let id: String
    let time: String
    let gregorianTime: String?
    let question: String
    let result: String
    let model: String?
    let lunar: String?
    let shiChen: String?
    let terms: [String]?
    let termMetas: [String]?
}

struct LoginResponse: Codable {
    let ok: Bool?
    let user: User?
    let error: String?
}

struct CurrentTime: Codable {
    let ok: Bool?
    let gregorian: String?
    let lunar: String?
    let shiChen: String?
}

struct Package: Codable, Identifiable {
    let id: Int
    let name: String
    let credits: Int
    let price: Double
}
