import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../firebase_options.dart';
import '../theme/pink_theme.dart';
import 'add_task_screen.dart';
import 'journal_screen.dart';
import 'products_screen.dart';
import 'profile_screen.dart';
import 'routine_screen.dart';

class TodoHomeScreen extends StatefulWidget {
  const TodoHomeScreen({super.key});

  @override
  State<TodoHomeScreen> createState() => _TodoHomeScreenState();
}

class _TodoHomeScreenState extends State<TodoHomeScreen> {
  int _tabIndex = 0;
  String _routineTime = 'morning';

  String _initials(User? user) {
    final name = user?.displayName?.trim();
    final source = (name != null && name.isNotEmpty)
        ? name
        : (user?.email?.split('@').first ?? 'AB');
    final parts = source.split(RegExp(r'\s+')).where((p) => p.isNotEmpty).toList();
    if (parts.isEmpty) return 'AB';
    if (parts.length == 1) {
      return parts.first.substring(0, parts.first.length >= 2 ? 2 : 1).toUpperCase();
    }
    return '${parts[0][0]}${parts[1][0]}'.toUpperCase();
  }

  Future<void> _seedStarterCabinet(String uid) async {
    final db = DefaultFirebaseOptions.db;
    final batch = db.batch();

    final starterSteps = [
      ('Hydrating Facial Cleanser', 'Cleanser', 'morning', 1, 'Apply gently', true),
      ('Supple Preparation Toner', 'Toner', 'morning', 2, 'Apply gently', true),
      ('Niacinamide 10% + Zinc 1%', 'Serum', 'morning', 3, 'Apply gently', true),
      ('Ultra Facial Cream', 'Moisturizer', 'morning', 4, 'Apply gently', false),
      ('Anthelios SPF 50+', 'Sunscreen', 'morning', 5, 'Two-finger amount', false),
      ('Gentle Oil Cleanser', 'Cleanser', 'night', 1, 'Massage for 60s', false),
      ('Barrier Repair Cream', 'Moisturizer', 'night', 2, 'Seal hydration overnight', false),
    ];

    for (final item in starterSteps) {
      final ref = db.collection('users').doc(uid).collection('routineSteps').doc();
      batch.set(ref, {
        'id': ref.id,
        'ownerId': uid,
        'title': item.$1,
        'category': item.$2,
        'timeOfDay': item.$3,
        'stepOrder': item.$4,
        'note': item.$5,
        'completed': item.$6,
        'createdAt': FieldValue.serverTimestamp(),
        'updatedAt': FieldValue.serverTimestamp(),
      });
    }

    final starterProducts = [
      ('Hydrating Facial Cleanser', 'CERAVE', 'Cleanser'),
      ('Niacinamide 10% + Zinc', 'THE ORDINARY', 'Serum'),
      ('Ultra Facial Cream', "KIEHL'S", 'Moisturizer'),
      ('Anthelios UVmune SPF 50+', 'LA ROCHE-POSAY', 'Sunscreen'),
    ];

    for (final prod in starterProducts) {
      final ref = db.collection('users').doc(uid).collection('products').doc();
      batch.set(ref, {
        'id': ref.id,
        'ownerId': uid,
        'name': prod.$1,
        'brand': prod.$2,
        'category': prod.$3,
        'addedToRoutine': true,
        'createdAt': FieldValue.serverTimestamp(),
        'updatedAt': FieldValue.serverTimestamp(),
      });
    }

    await batch.commit();
  }

  void _openAddProduct() {
    Navigator.of(context).push(
      MaterialPageRoute<void>(builder: (_) => const AddProductScreen()),
    );
  }

  void _openAddRoutineStep(int nextOrder) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => AddRoutineStepScreen(
          initialTimeOfDay: _routineTime,
          nextOrder: nextOrder,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final user = FirebaseAuth.instance.currentUser;
    final uid = user!.uid;
    final db = DefaultFirebaseOptions.db;

    return StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
      stream: db
          .collection('users')
          .doc(uid)
          .collection('routineSteps')
          .where('ownerId', isEqualTo: uid)
          .limit(100)
          .snapshots(),
      builder: (context, stepsSnap) {
        return StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
          stream: db
              .collection('users')
              .doc(uid)
              .collection('products')
              .where('ownerId', isEqualTo: uid)
              .limit(100)
              .snapshots(),
          builder: (context, productsSnap) {
            return StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
              stream: db
                  .collection('users')
                  .doc(uid)
                  .collection('journalEntries')
                  .where('ownerId', isEqualTo: uid)
                  .limit(100)
                  .snapshots(),
              builder: (context, journalSnap) {
                final steps = stepsSnap.data?.docs ?? [];
                final products = productsSnap.data?.docs ?? [];
                final entries = journalSnap.data?.docs ?? [];

                final morningSteps = steps
                    .where((d) => (d.data()['timeOfDay'] ?? 'morning') == 'morning')
                    .toList();
                final morningCompleted =
                    morningSteps.where((d) => d.data()['completed'] == true).length;
                final morningTotal = morningSteps.length;
                final percent = morningTotal == 0
                    ? 0
                    : ((morningCompleted / morningTotal) * 100).round();

                final nightSteps = steps
                    .where((d) => d.data()['timeOfDay'] == 'night')
                    .toList();

                final body = switch (_tabIndex) {
                  0 => _buildHomeTab(
                      context: context,
                      uid: uid,
                      percent: percent,
                      completed: morningCompleted,
                      total: morningTotal,
                      nightCount: nightSteps.length,
                      products: products,
                      onContinueRoutine: () => setState(() {
                        _routineTime = 'morning';
                        _tabIndex = 1;
                      }),
                      onOpenRoutine: (time) => setState(() {
                        _routineTime = time;
                        _tabIndex = 1;
                      }),
                      onOpenProducts: () => setState(() => _tabIndex = 2),
                    ),
                  1 => RoutineScreen(
                      routineTime: _routineTime,
                      onChangeTime: (t) => setState(() => _routineTime = t),
                      steps: steps,
                      onAddStep: () {
                        final countForTime = steps
                            .where((d) => (d.data()['timeOfDay'] ?? 'morning') == _routineTime)
                            .length;
                        _openAddRoutineStep(countForTime + 1);
                      },
                    ),
                  2 => ProductsScreen(
                      products: products,
                      onAddProduct: _openAddProduct,
                    ),
                  3 => JournalScreen(entries: entries),
                  _ => ProfileScreen(
                      routineCount: steps.length,
                      productCount: products.length,
                      user: user,
                      onLoadStarter: () => _seedStarterCabinet(uid),
                    ),
                };

                return Scaffold(
                  appBar: AppBar(
                    backgroundColor: PinkTheme.canvas,
                    elevation: 0,
                    title: Row(
                      children: [
                        Container(
                          width: 34,
                          height: 34,
                          decoration: BoxDecoration(
                            color: PinkTheme.primaryPink,
                            borderRadius: BorderRadius.circular(11),
                          ),
                          child: const Icon(
                            Icons.auto_awesome,
                            color: Colors.white,
                            size: 18,
                          ),
                        ),
                        const SizedBox(width: 10),
                        const Text(
                          'GlowUp',
                          style: TextStyle(
                            color: PinkTheme.textPrimary,
                            fontWeight: FontWeight.w700,
                            fontSize: 20,
                          ),
                        ),
                      ],
                    ),
                    actions: [
                      Padding(
                        padding: const EdgeInsets.only(right: 16),
                        child: GestureDetector(
                          onTap: () => setState(() => _tabIndex = 4),
                          child: CircleAvatar(
                            radius: 18,
                            backgroundColor: PinkTheme.softPink,
                            child: Text(
                              _initials(user),
                              style: const TextStyle(
                                color: PinkTheme.textPrimary,
                                fontWeight: FontWeight.w700,
                                fontSize: 12,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                  body: body,
                  floatingActionButton: _tabIndex == 0
                      ? FloatingActionButton.extended(
                          backgroundColor: PinkTheme.primaryPink,
                          foregroundColor: Colors.white,
                          shape: const StadiumBorder(),
                          onPressed: _openAddProduct,
                          icon: const Icon(Icons.add),
                          label: const Text('Add product'),
                        )
                      : null,
                  bottomNavigationBar: NavigationBar(
                    selectedIndex: _tabIndex,
                    backgroundColor: Colors.white,
                    indicatorColor: PinkTheme.softPink,
                    onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
                    destinations: const [
                      NavigationDestination(
                        icon: Icon(Icons.home_outlined),
                        selectedIcon: Icon(Icons.home, color: PinkTheme.roseDark),
                        label: 'Home',
                      ),
                      NavigationDestination(
                        icon: Icon(Icons.checklist_outlined),
                        selectedIcon: Icon(Icons.checklist, color: PinkTheme.roseDark),
                        label: 'Routine',
                      ),
                      NavigationDestination(
                        icon: Icon(Icons.spa_outlined),
                        selectedIcon: Icon(Icons.spa, color: PinkTheme.roseDark),
                        label: 'Products',
                      ),
                      NavigationDestination(
                        icon: Icon(Icons.menu_book_outlined),
                        selectedIcon: Icon(Icons.menu_book, color: PinkTheme.roseDark),
                        label: 'Journal',
                      ),
                      NavigationDestination(
                        icon: Icon(Icons.person_outline),
                        selectedIcon: Icon(Icons.person, color: PinkTheme.roseDark),
                        label: 'Profile',
                      ),
                    ],
                  ),
                );
              },
            );
          },
        );
      },
    );
  }

  Widget _buildHomeTab({
    required BuildContext context,
    required String uid,
    required int percent,
    required int completed,
    required int total,
    required int nightCount,
    required List<QueryDocumentSnapshot<Map<String, dynamic>>> products,
    required VoidCallback onContinueRoutine,
    required ValueChanged<String> onOpenRoutine,
    required VoidCallback onOpenProducts,
  }) {
    final todayLabel = DateFormat('EEEE, d MMM').format(DateTime.now()).toUpperCase();
    final recentProducts = products.take(2).toList();

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 96),
      children: [
        Text(
          todayLabel,
          style: const TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            letterSpacing: 1.2,
            color: PinkTheme.roseDark,
          ),
        ),
        const SizedBox(height: 4),
        const Text(
          'Hello, Beautiful!',
          style: TextStyle(
            fontSize: 30,
            fontWeight: FontWeight.w700,
            color: PinkTheme.textPrimary,
          ),
        ),
        const SizedBox(height: 4),
        const Text(
          'Your skin deserves a little love today.',
          style: TextStyle(color: PinkTheme.textMuted),
        ),
        const SizedBox(height: 18),
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: PinkTheme.card,
            borderRadius: BorderRadius.circular(26),
            border: Border.all(color: PinkTheme.border),
            boxShadow: [
              BoxShadow(
                color: PinkTheme.primaryPink.withValues(alpha: 0.08),
                blurRadius: 24,
                offset: const Offset(0, 10),
              ),
            ],
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'DAILY PROGRESS',
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 1.0,
                        color: PinkTheme.roseDark,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      total == 0 ? 'Start your ritual' : "You're glowing!",
                      style: const TextStyle(
                        fontSize: 21,
                        fontWeight: FontWeight.w700,
                        color: PinkTheme.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      total == 0
                          ? 'Load starter steps below or add your own'
                          : '$completed of $total steps completed',
                      style: const TextStyle(color: PinkTheme.textMuted, fontSize: 13),
                    ),
                    const SizedBox(height: 12),
                    GestureDetector(
                      onTap: onContinueRoutine,
                      child: const Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            'Continue routine',
                            style: TextStyle(
                              color: PinkTheme.roseDark,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          SizedBox(width: 4),
                          Icon(Icons.chevron_right, size: 18, color: PinkTheme.roseDark),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              SizedBox(
                width: 92,
                height: 92,
                child: Stack(
                  alignment: Alignment.center,
                  children: [
                    SizedBox(
                      width: 92,
                      height: 92,
                      child: CircularProgressIndicator(
                        value: total == 0 ? 0.0 : completed / total,
                        strokeWidth: 8,
                        backgroundColor: const Color(0xFFF1E7EA),
                        valueColor: const AlwaysStoppedAnimation<Color>(PinkTheme.primaryPink),
                      ),
                    ),
                    Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          '$percent%',
                          style: const TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.w700,
                            color: PinkTheme.textPrimary,
                          ),
                        ),
                        const Text(
                          'complete',
                          style: TextStyle(fontSize: 10.5, color: PinkTheme.textMuted),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        if (total == 0 && products.isEmpty) ...[
          const SizedBox(height: 12),
          OutlinedButton.icon(
            onPressed: () => _seedStarterCabinet(uid),
            icon: const Icon(Icons.auto_awesome),
            label: const Text('Load Starter Skincare Routine & Cabinet'),
            style: OutlinedButton.styleFrom(
              foregroundColor: PinkTheme.roseDark,
              side: const BorderSide(color: PinkTheme.border),
              backgroundColor: Colors.white,
              minimumSize: const Size.fromHeight(46),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
            ),
          ),
        ],
        const SizedBox(height: 22),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  "TODAY'S PLAN",
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 1.0,
                    color: PinkTheme.roseDark,
                  ),
                ),
                Text(
                  'Your routines',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700),
                ),
              ],
            ),
            TextButton(
              onPressed: () => onOpenRoutine('morning'),
              child: const Text(
                'See all',
                style: TextStyle(color: PinkTheme.roseDark, fontWeight: FontWeight.w600),
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            Expanded(
              child: GestureDetector(
                onTap: () => onOpenRoutine('morning'),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: PinkTheme.morningCream,
                    borderRadius: BorderRadius.circular(22),
                    border: Border.all(color: const Color(0xFFF3E8D2)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 36,
                        height: 36,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Icon(
                          Icons.wb_sunny_outlined,
                          size: 18,
                          color: PinkTheme.roseDark,
                        ),
                      ),
                      const SizedBox(height: 12),
                      const Text(
                        'Morning',
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                      ),
                      Text(
                        '$completed of $total complete',
                        style: const TextStyle(fontSize: 12, color: PinkTheme.textMuted),
                      ),
                      const SizedBox(height: 12),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(6),
                        child: LinearProgressIndicator(
                          value: total == 0 ? 0.0 : completed / total,
                          minHeight: 5,
                          backgroundColor: const Color(0xFFEAE0D0),
                          valueColor:
                              const AlwaysStoppedAnimation<Color>(PinkTheme.primaryPink),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: GestureDetector(
                onTap: () => onOpenRoutine('night'),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: PinkTheme.nightLavender,
                    borderRadius: BorderRadius.circular(22),
                    border: Border.all(color: const Color(0xFFEBE2F2)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 36,
                        height: 36,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Icon(
                          Icons.nightlight_outlined,
                          size: 18,
                          color: PinkTheme.roseDark,
                        ),
                      ),
                      const SizedBox(height: 12),
                      const Text(
                        'Night',
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                      ),
                      Text(
                        nightCount == 0 ? 'Starts at 8:00 PM' : '$nightCount PM steps ready',
                        style: const TextStyle(fontSize: 12, color: PinkTheme.textMuted),
                      ),
                      const SizedBox(height: 12),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(6),
                        child: const LinearProgressIndicator(
                          value: 0.08,
                          minHeight: 5,
                          backgroundColor: Color(0xFFE4DCEB),
                          valueColor: AlwaysStoppedAnimation<Color>(PinkTheme.primaryPink),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: PinkTheme.card,
            borderRadius: BorderRadius.circular(22),
            border: Border.all(color: PinkTheme.border),
          ),
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: const BoxDecoration(
                  color: PinkTheme.softPink,
                  shape: BoxShape.circle,
                ),
                child: const Icon(Icons.auto_awesome, size: 18, color: PinkTheme.roseDark),
              ),
              const SizedBox(width: 12),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'GLOW NOTE',
                      style: TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 0.9,
                        color: PinkTheme.roseDark,
                      ),
                    ),
                    SizedBox(height: 3),
                    Text(
                      'Apply serum to slightly damp skin to help lock in hydration.',
                      style: TextStyle(fontSize: 13, color: PinkTheme.textPrimary),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 22),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'YOUR SHELF',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 1.0,
                    color: PinkTheme.roseDark,
                  ),
                ),
                Text(
                  'Recently added',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700),
                ),
              ],
            ),
            TextButton(
              onPressed: onOpenProducts,
              child: const Text(
                'View all',
                style: TextStyle(color: PinkTheme.roseDark, fontWeight: FontWeight.w600),
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        if (recentProducts.isEmpty)
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: PinkTheme.card,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: PinkTheme.border),
            ),
            child: const Text(
              'No products in your shelf yet. Tap + Add product to start.',
              style: TextStyle(color: PinkTheme.textMuted),
            ),
          )
        else
          Row(
            children: recentProducts.map((doc) {
              final d = doc.data();
              final cat = d['category']?.toString() ?? 'Serum';
              return Expanded(
                child: GestureDetector(
                  onTap: onOpenProducts,
                  child: Container(
                    margin: const EdgeInsets.only(right: 8),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: PinkTheme.card,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: PinkTheme.border),
                    ),
                    child: Row(
                      children: [
                        Container(
                          width: 44,
                          height: 44,
                          decoration: BoxDecoration(
                            color: PinkTheme.categoryBackdrop(cat),
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: const Icon(
                            Icons.spa_outlined,
                            color: PinkTheme.roseDark,
                            size: 20,
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                d['name']?.toString() ?? '',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontWeight: FontWeight.w700,
                                  fontSize: 12.5,
                                ),
                              ),
                              Text(
                                d['brand']?.toString() ?? '',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 11,
                                  color: PinkTheme.textMuted,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
      ],
    );
  }
}
