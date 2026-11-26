// ============================================
// FLUTTER ICON EXPORT - PREMIUM ICON SYSTEM
// Auto-generated from SVG sources
// ============================================

import 'package:flutter/material.dart';

// Color constants for each concept
class LuxuryColors {
  static const Color primary = Color(0xFFFFD600);
  static const Color secondary = Color(0xFF00A651);
  static const Color charcoal = Color(0xFF1A1A2E);
  static const Color warmGray = Color(0xFF6B7280);
  static const Color softGold = Color(0xFFC9A84C);
}

class MinimalColors {
  static const Color primary = Color(0xFF1A1A2E);
  static const Color secondary = Color(0xFF6B7280);
  static const Color accent = Color(0xFF00A651);
}

class FuturisticColors {
  static const Color neonGreen = Color(0xFF00FF88);
  static const Color electricBlue = Color(0xFF00D4FF);
  static const Color neonPurple = Color(0xFFA855F7);
  static const Color alertRed = Color(0xFFFF3B30);
  static const Color darkBackground = Color(0xFF0A0A0F);
}

// ============================================
// CONCEPT 1: LUXURY PREMIUM ICONS
// ============================================

class LuxuryIcons {
  // Home Icon
  static Widget home({double size = 24, Color? color}) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _LuxuryHomePainter(color: color ?? LuxuryColors.primary),
      ),
    );
  }

  // Cart Icon
  static Widget cart({double size = 24, Color? color, int count = 0}) {
    return Stack(
      children: [
        SizedBox(
          width: size,
          height: size,
          child: CustomPaint(
            painter: _LuxuryCartPainter(color: color ?? LuxuryColors.primary),
          ),
        ),
        if (count > 0)
          Positioned(
            right: 0,
            top: 0,
            child: Container(
              padding: const EdgeInsets.all(2),
              decoration: BoxDecoration(
                color: Colors.red,
                borderRadius: BorderRadius.circular(size / 4),
              ),
              constraints: BoxConstraints(
                minWidth: size / 3,
                minHeight: size / 3,
              ),
              child: Text(
                count.toString(),
                style: TextStyle(
                  color: Colors.white,
                  fontSize: size / 5,
                  fontWeight: FontWeight.bold,
                ),
                textAlign: TextAlign.center,
              ),
            ),
          ),
      ],
    );
  }

  // Search Icon
  static Widget search({double size = 24, Color? color}) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _LuxurySearchPainter(color: color ?? LuxuryColors.primary),
      ),
    );
  }

  // Add more luxury icons as needed...
}

// ============================================
// CONCEPT 2: MINIMAL MODERN ICONS
// ============================================

class MinimalIcons {
  // Home Icon
  static Widget home({double size = 24, Color? color}) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _MinimalHomePainter(color: color ?? MinimalColors.primary),
      ),
    );
  }

  // Cart Icon
  static Widget cart({double size = 24, Color? color, int count = 0}) {
    return Stack(
      children: [
        SizedBox(
          width: size,
          height: size,
          child: CustomPaint(
            painter: _MinimalCartPainter(color: color ?? MinimalColors.primary),
          ),
        ),
        if (count > 0)
          Positioned(
            right: 0,
            top: 0,
            child: Container(
              padding: const EdgeInsets.all(2),
              decoration: BoxDecoration(
                color: Colors.red,
                borderRadius: BorderRadius.circular(size / 4),
              ),
              constraints: BoxConstraints(
                minWidth: size / 3,
                minHeight: size / 3,
              ),
              child: Text(
                count.toString(),
                style: TextStyle(
                  color: Colors.white,
                  fontSize: size / 5,
                  fontWeight: FontWeight.bold,
                ),
                textAlign: TextAlign.center,
              ),
            ),
          ),
      ],
    );
  }

  // Add more minimal icons as needed...
}

// ============================================
// CONCEPT 3: FUTURISTIC AI COMMERCE ICONS
// ============================================

class FuturisticIcons {
  // Home Icon
  static Widget home({double size = 24, Color? color}) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _FuturisticHomePainter(color: color ?? FuturisticColors.neonGreen),
      ),
    );
  }

  // Cart Icon
  static Widget cart({double size = 24, Color? color, int count = 0}) {
    return Stack(
      children: [
        SizedBox(
          width: size,
          height: size,
          child: CustomPaint(
            painter: _FuturisticCartPainter(color: color ?? FuturisticColors.neonGreen),
          ),
        ),
        if (count > 0)
          Positioned(
            right: 0,
            top: 0,
            child: Container(
              padding: const EdgeInsets.all(2),
              decoration: BoxDecoration(
                color: FuturisticColors.alertRed,
                borderRadius: BorderRadius.circular(size / 4),
                boxShadow: [
                  BoxShadow(
                    color: FuturisticColors.alertRed.withOpacity(0.5),
                    blurRadius: 8,
                    spreadRadius: 2,
                  ),
                ],
              ),
              constraints: BoxConstraints(
                minWidth: size / 3,
                minHeight: size / 3,
              ),
              child: Text(
                count.toString(),
                style: TextStyle(
                  color: Colors.white,
                  fontSize: size / 5,
                  fontWeight: FontWeight.bold,
                ),
                textAlign: TextAlign.center,
              ),
            ),
          ),
      ],
    );
  }

  // Add more futuristic icons as needed...
}

// ============================================
// CUSTOM PAINTERS
// ============================================

class _LuxuryHomePainter extends CustomPainter {
  final Color color;

  _LuxuryHomePainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final path = Path()
      ..moveTo(size.width * 0.125, size.height * 0.396)
      ..lineTo(size.width * 0.5, size.height * 0.125)
      ..lineTo(size.width * 0.875, size.height * 0.396)
      ..lineTo(size.width * 0.875, size.height * 0.792)
      ..arcToPoint(
        Offset(size.width * 0.792, size.height * 0.875),
        radius: Radius.circular(size.width * 0.083),
      )
      ..lineTo(size.width * 0.208, size.height * 0.875)
      ..arcToPoint(
        Offset(size.width * 0.125, size.height * 0.792),
        radius: Radius.circular(size.width * 0.083),
      )
      ..close();

    canvas.drawPath(path, paint);

    // Door
    final doorPath = Path()
      ..moveTo(size.width * 0.375, size.height * 0.917)
      ..lineTo(size.width * 0.375, size.height * 0.5)
      ..lineTo(size.width * 0.625, size.height * 0.5)
      ..lineTo(size.width * 0.625, size.height * 0.917);

    canvas.drawPath(doorPath, paint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _LuxuryCartPainter extends CustomPainter {
  final Color color;

  _LuxuryCartPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final path = Path()
      ..moveTo(size.width * 0.25, size.height * 0.083)
      ..lineTo(size.width * 0.125, size.height * 0.25)
      ..lineTo(size.width * 0.125, size.height * 0.833)
      ..arcToPoint(
        Offset(size.width * 0.208, size.height * 0.917),
        radius: Radius.circular(size.width * 0.083),
      )
      ..lineTo(size.width * 0.792, size.height * 0.917)
      ..arcToPoint(
        Offset(size.width * 0.875, size.height * 0.833),
        radius: Radius.circular(size.width * 0.083),
      )
      ..lineTo(size.width * 0.875, size.height * 0.25)
      ..lineTo(size.width * 0.75, size.height * 0.083);

    canvas.drawPath(path, paint);

    // Handle
    canvas.drawLine(
      Offset(size.width * 0.125, size.height * 0.25),
      Offset(size.width * 0.875, size.height * 0.25),
      paint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter) => false;
}

class _LuxurySearchPainter extends CustomPainter {
  final Color color;

  _LuxurySearchPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;

    // Circle
    canvas.drawCircle(
      Offset(size.width * 0.458, size.height * 0.458),
      size.width * 0.292,
      paint,
    );

    // Handle
    canvas.drawLine(
      Offset(size.width * 0.667, size.height * 0.667),
      Offset(size.width * 0.833, size.height * 0.833),
      paint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter) => false;
}

class _MinimalHomePainter extends CustomPainter {
  final Color color;

  _MinimalHomePainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final path = Path()
      ..moveTo(size.width * 0.125, size.height * 0.396)
      ..lineTo(size.width * 0.5, size.height * 0.125)
      ..lineTo(size.width * 0.875, size.height * 0.396)
      ..lineTo(size.width * 0.875, size.height * 0.792)
      ..arcToPoint(
        Offset(size.width * 0.792, size.height * 0.875),
        radius: Radius.circular(size.width * 0.083),
      )
      ..lineTo(size.width * 0.208, size.height * 0.875)
      ..arcToPoint(
        Offset(size.width * 0.125, size.height * 0.792),
        radius: Radius.circular(size.width * 0.083),
      )
      ..close();

    canvas.drawPath(path, paint);

    final doorPath = Path()
      ..moveTo(size.width * 0.375, size.height * 0.917)
      ..lineTo(size.width * 0.375, size.height * 0.5)
      ..lineTo(size.width * 0.625, size.height * 0.5)
      ..lineTo(size.width * 0.625, size.height * 0.917);

    canvas.drawPath(doorPath, paint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter) => false;
}

class _MinimalCartPainter extends CustomPainter {
  final Color color;

  _MinimalCartPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final path = Path()
      ..moveTo(size.width * 0.25, size.height * 0.083)
      ..lineTo(size.width * 0.125, size.height * 0.25)
      ..lineTo(size.width * 0.125, size.height * 0.833)
      ..arcToPoint(
        Offset(size.width * 0.208, size.height * 0.917),
        radius: Radius.circular(size.width * 0.083),
      )
      ..lineTo(size.width * 0.792, size.height * 0.917)
      ..arcToPoint(
        Offset(size.width * 0.875, size.height * 0.833),
        radius: Radius.circular(size.width * 0.083),
      )
      ..lineTo(size.width * 0.875, size.height * 0.25)
      ..lineTo(size.width * 0.75, size.height * 0.083);

    canvas.drawPath(path, paint);
    canvas.drawLine(
      Offset(size.width * 0.125, size.height * 0.25),
      Offset(size.width * 0.875, size.height * 0.25),
      paint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter) => false;
}

class _FuturisticHomePainter extends CustomPainter {
  final Color color;

  _FuturisticHomePainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    // Glow effect
    final glowPaint = Paint()
      ..color = color.withOpacity(0.3)
      ..strokeWidth = 3
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4);

    final path = Path()
      ..moveTo(size.width * 0.125, size.height * 0.396)
      ..lineTo(size.width * 0.5, size.height * 0.125)
      ..lineTo(size.width * 0.875, size.height * 0.396)
      ..lineTo(size.width * 0.875, size.height * 0.792)
      ..arcToPoint(
        Offset(size.width * 0.792, size.height * 0.875),
        radius: Radius.circular(size.width * 0.083),
      )
      ..lineTo(size.width * 0.208, size.height * 0.875)
      ..arcToPoint(
        Offset(size.width * 0.125, size.height * 0.792),
        radius: Radius.circular(size.width * 0.083),
      )
      ..close();

    // Draw glow first
    canvas.drawPath(path, glowPaint);
    // Draw main path
    canvas.drawPath(path, paint);

    final doorPath = Path()
      ..moveTo(size.width * 0.375, size.height * 0.917)
      ..lineTo(size.width * 0.375, size.height * 0.5)
      ..lineTo(size.width * 0.625, size.height * 0.5)
      ..lineTo(size.width * 0.625, size.height * 0.917);

    canvas.drawPath(doorPath, glowPaint);
    canvas.drawPath(doorPath, paint);

    // Center dot
    canvas.drawCircle(
      Offset(size.width * 0.5, size.height * 0.5),
      size.width * 0.0625,
      Paint()..color = color,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter) => false;
}

class _FuturisticCartPainter extends CustomPainter {
  final Color color;

  _FuturisticCartPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final glowPaint = Paint()
      ..color = color.withOpacity(0.3)
      ..strokeWidth = 3
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4);

    final path = Path()
      ..moveTo(size.width * 0.25, size.height * 0.083)
      ..lineTo(size.width * 0.125, size.height * 0.25)
      ..lineTo(size.width * 0.125, size.height * 0.833)
      ..arcToPoint(
        Offset(size.width * 0.208, size.height * 0.917),
        radius: Radius.circular(size.width * 0.083),
      )
      ..lineTo(size.width * 0.792, size.height * 0.917)
      ..arcToPoint(
        Offset(size.width * 0.875, size.height * 0.833),
        radius: Radius.circular(size.width * 0.083),
      )
      ..lineTo(size.width * 0.875, size.height * 0.25)
      ..lineTo(size.width * 0.75, size.height * 0.083);

    canvas.drawPath(path, glowPaint);
    canvas.drawPath(path, paint);
    canvas.drawLine(
      Offset(size.width * 0.125, size.height * 0.25),
      Offset(size.width * 0.875, size.height * 0.25),
      glowPaint,
    );
    canvas.drawLine(
      Offset(size.width * 0.125, size.height * 0.25),
      Offset(size.width * 0.875, size.height * 0.25),
      paint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter) => false;
}

// ============================================
// ANIMATION WIDGETS
// ============================================

class AnimatedIcon extends StatefulWidget {
  final Widget child;
  final AnimationType animationType;
  final Duration duration;

  const AnimatedIcon({
    Key? key,
    required this.child,
    this.animationType = AnimationType.pulse,
    this.duration = const Duration(milliseconds: 1500),
  }) : super(key: key);

  @override
  State<AnimatedIcon> createState() => _AnimatedIconState();
}

class _AnimatedIconState extends State<AnimatedIcon>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _animation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: widget.duration,
      vsync: this,
    );

    switch (widget.animationType) {
      case AnimationType.pulse:
        _animation = Tween<double>(begin: 0.5, end: 1.0).animate(
          CurvedAnimation(parent: _controller, curve: Curves.easeInOut),
        );
        _controller.repeat(reverse: true);
        break;
      case AnimationType.bounce:
        _animation = Tween<double>(begin: 0, end: -6).animate(
          CurvedAnimation(parent: _controller, curve: Curves.easeInOut),
        );
        _controller.repeat(reverse: true);
        break;
      case AnimationType.spin:
        _animation = Tween<double>(begin: 0, end: 2 * 3.14159).animate(
          CurvedAnimation(parent: _controller, curve: Curves.linear),
        );
        _controller.repeat();
        break;
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _animation,
      builder: (context, child) {
        switch (widget.animationType) {
          case AnimationType.pulse:
            return Opacity(
              opacity: _animation.value,
              child: widget.child,
            );
          case AnimationType.bounce:
            return Transform.translate(
              offset: Offset(0, _animation.value),
              child: widget.child,
            );
          case AnimationType.spin:
            return Transform.rotate(
              angle: _animation.value,
              child: widget.child,
            );
        }
      },
    );
  }
}

enum AnimationType {
  pulse,
  bounce,
  spin,
}

// ============================================
// USAGE EXAMPLES
// ============================================

/*
// Luxury Icon
LuxuryIcons.home(size: 24, color: LuxuryColors.primary)
LuxuryIcons.cart(size: 32, color: LuxuryColors.primary, count: 3)

// Minimal Icon
MinimalIcons.home(size: 24, color: MinimalColors.primary)
MinimalIcons.cart(size: 32, color: MinimalColors.primary, count: 3)

// Futuristic Icon
FuturisticIcons.home(size: 24, color: FuturisticColors.neonGreen)
FuturisticIcons.cart(size: 32, color: FuturisticColors.neonGreen, count: 3)

// Animated Icon
AnimatedIcon(
  animationType: AnimationType.pulse,
  child: FuturisticIcons.home(size: 24),
)
*/
