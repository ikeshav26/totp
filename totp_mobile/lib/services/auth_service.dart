import 'dart:convert';
import 'package:flutter_web_auth_2/flutter_web_auth_2.dart';
import 'package:http/http.dart' as http;

class AuthUser {
  const AuthUser({
    required this.id,
    required this.name,
    required this.email,
    required this.avatar,
    required this.totpEnabled,
  });

  final int id;
  final String name;
  final String email;
  final String avatar;
  final bool totpEnabled;

  factory AuthUser.fromJson(Map<String, dynamic> json) {
    return AuthUser(
      id: json['id'] as int,
      name: json['name'] as String,
      email: json['email'] as String,
      avatar: (json['avatar'] as String?) ?? '',
      totpEnabled: (json['totpEnabled'] as bool?) ?? false,
    );
  }
}

class AuthResult {
  const AuthResult({required this.token, required this.user});

  final String token;
  final AuthUser user;
}

class AuthService {
  static const String callbackScheme = 'totpmobile';

  // Use `adb reverse tcp:3000 tcp:3000` with http://localhost:3000 for Android emulator/USB,
  // or pass --dart-define=API_URL=https://your-tunnel-url
  static const String apiUrl = String.fromEnvironment(
    'API_URL',
    defaultValue: 'http://localhost:3000',
  );

  Future<AuthResult> signInWithGoogle() async {
    final result = await FlutterWebAuth2.authenticate(
      url: '$apiUrl/auth/google',
      callbackUrlScheme: callbackScheme,
    );

    final callbackUri = Uri.parse(result);
    final error = callbackUri.queryParameters['error'];
    if (error != null) {
      final message = callbackUri.queryParameters['message'] ?? error;
      throw Exception(message);
    }

    final token = callbackUri.queryParameters['token'];
    if (token == null || token.isEmpty) {
      throw Exception('Missing auth token in OAuth callback');
    }

    final user = await fetchMe(token);
    return AuthResult(token: token, user: user);
  }

  Future<AuthUser> fetchMe(String token) async {
    final response = await http.get(
      Uri.parse('$apiUrl/auth/me'),
      headers: {'Authorization': 'Bearer $token'},
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to load user profile (${response.statusCode})');
    }

    return AuthUser.fromJson(
      jsonDecode(response.body) as Map<String, dynamic>,
    );
  }
}
