"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SESSION_MAX_AGE = exports.SESSION_COOKIE_NAME = void 0;
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.createToken = createToken;
exports.setSessionCookie = setSessionCookie;
exports.clearSessionCookie = clearSessionCookie;
exports.createSession = createSession;
exports.getSession = getSession;
exports.getCurrentUser = getCurrentUser;
exports.getUserByEmail = getUserByEmail;
exports.createUser = createUser;
exports.getProfileByUserId = getProfileByUserId;
var bcryptjs_1 = require("bcryptjs");
var crypto_1 = require("crypto");
var headers_1 = require("next/headers");
var db_1 = require("@/lib/db");
exports.SESSION_COOKIE_NAME = 'session_token';
exports.SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari
function hashPassword(password) {
    return bcryptjs_1.default.hash(password, 10);
}
function verifyPassword(password, hash) {
    return bcryptjs_1.default.compare(password, hash);
}
function createToken() {
    return (0, crypto_1.randomBytes)(32).toString('hex');
}
function setSessionCookie(response, token) {
    response.cookies.set({
        name: exports.SESSION_COOKIE_NAME,
        value: token,
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: exports.SESSION_MAX_AGE,
    });
}
function clearSessionCookie(response) {
    response.cookies.set({
        name: exports.SESSION_COOKIE_NAME,
        value: '',
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 0,
    });
}
function createSession(userId) {
    return __awaiter(this, void 0, void 0, function () {
        var token, expiresAt;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    token = createToken();
                    expiresAt = new Date(Date.now() + exports.SESSION_MAX_AGE * 1000);
                    return [4 /*yield*/, db_1.db.query('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', [token, userId, expiresAt])];
                case 1:
                    _a.sent();
                    return [2 /*return*/, token];
            }
        });
    });
}
function getSession(token) {
    return __awaiter(this, void 0, void 0, function () {
        var row;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!token)
                        return [2 /*return*/, null];
                    return [4 /*yield*/, (0, db_1.queryOne)("SELECT s.token, u.id AS user_id, u.email, p.id AS profile_id, p.username, p.role,\n      p.created_at, p.updated_at\n      FROM sessions s\n      JOIN users u ON u.id = s.user_id\n      LEFT JOIN profiles p ON p.user_id = u.id\n      WHERE s.token = ? AND s.expires_at > NOW()", [token])];
                case 1:
                    row = _a.sent();
                    if (!row)
                        return [2 /*return*/, null];
                    return [2 /*return*/, {
                            user: {
                                id: row.user_id,
                                email: row.email,
                            },
                            profile: row.profile_id
                                ? {
                                    id: row.profile_id,
                                    username: row.username,
                                    role: row.role,
                                    created_at: row.created_at.toISOString(),
                                    updated_at: row.updated_at.toISOString(),
                                }
                                : null,
                        }];
            }
        });
    });
}
function getCurrentUser() {
    return __awaiter(this, void 0, void 0, function () {
        var cookieHeader, token;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, headers_1.headers)()];
                case 1:
                    cookieHeader = (_a.sent()).get('cookie');
                    token = cookieHeader
                        ? Object.fromEntries(cookieHeader.split(';').map(function (cookie) {
                            var _a = cookie.split('='), name = _a[0], value = _a.slice(1);
                            return [name.trim(), decodeURIComponent(value.join('=').trim())];
                        }))[exports.SESSION_COOKIE_NAME]
                        : undefined;
                    return [2 /*return*/, getSession(token)];
            }
        });
    });
}
function getUserByEmail(email) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            return [2 /*return*/, (0, db_1.queryOne)('SELECT id, password_hash FROM users WHERE email = ?', [email])];
        });
    });
}
function createUser(email, passwordHash, username, role) {
    return __awaiter(this, void 0, void 0, function () {
        var userId, profileId;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    userId = (0, crypto_1.randomBytes)(16).toString('hex');
                    return [4 /*yield*/, db_1.db.query('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)', [userId, email, passwordHash])];
                case 1:
                    _a.sent();
                    profileId = (0, crypto_1.randomBytes)(16).toString('hex');
                    return [4 /*yield*/, db_1.db.query('INSERT INTO profiles (id, user_id, username, role) VALUES (?, ?, ?, ?)', [profileId, userId, username, role])];
                case 2:
                    _a.sent();
                    return [2 /*return*/, userId];
            }
        });
    });
}
function getProfileByUserId(userId) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            return [2 /*return*/, (0, db_1.queryOne)('SELECT id, username, role, created_at, updated_at FROM profiles WHERE user_id = ?', [userId])];
        });
    });
}
