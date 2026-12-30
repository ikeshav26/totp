import 'package:flutter_test/flutter_test.dart';
import 'package:totp_mobile/main.dart';

void main() {
  testWidgets('Renders Google sign-in button', (WidgetTester tester) async {
    await tester.pumpWidget(const MyApp());

    expect(find.text('Continue with Google'), findsOneWidget);
  });
}
