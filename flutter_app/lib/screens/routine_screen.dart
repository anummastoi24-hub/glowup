import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import '../theme/pink_theme.dart';

class RoutineScreen extends StatelessWidget {
  const RoutineScreen({
    super.key,
    required this.routineTime,
    required this.onChangeTime,
    required this.steps,
    required this.onAddStep,
  });

  final String routineTime;
  final ValueChanged<String> onChangeTime;
  final List<QueryDocumentSnapshot<Map<String, dynamic>>> steps;
  final VoidCallback onAddStep;

  @override
  Widget build(BuildContext context) {
    final scoped = steps
        .where((d) => (d.data()['timeOfDay'] ?? 'morning') == routineTime)
        .toList()
      ..sort(
        (a, b) => ((a.data()['stepOrder'] as num?) ?? 1)
            .compareTo((b.data()['stepOrder'] as num?) ?? 1),
      );

    final completed = scoped.where((d) => d.data()['completed'] == true).length;
    final total = scoped.length;
    final remaining = (total - completed).clamp(0, total);
    final progress = total == 0 ? 0.0 : completed / total;

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
      children: [
        const Text(
          'My Skincare Routine',
          style: TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.w700,
            color: PinkTheme.textPrimary,
          ),
        ),
        const SizedBox(height: 4),
        const Text(
          'Small steps, beautiful results',
          style: TextStyle(color: PinkTheme.textMuted),
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(5),
          decoration: BoxDecoration(
            color: const Color(0xFFF5EAEE),
            borderRadius: BorderRadius.circular(18),
          ),
          child: Row(
            children: [
              Expanded(
                child: _TimeTabButton(
                  label: 'Morning',
                  icon: Icons.wb_sunny_outlined,
                  active: routineTime == 'morning',
                  onTap: () => onChangeTime('morning'),
                ),
              ),
              Expanded(
                child: _TimeTabButton(
                  label: 'Night',
                  icon: Icons.nightlight_outlined,
                  active: routineTime == 'night',
                  onTap: () => onChangeTime('night'),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: PinkTheme.card,
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: PinkTheme.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    routineTime == 'morning' ? 'Morning glow' : 'Night glow',
                    style: const TextStyle(color: PinkTheme.textMuted),
                  ),
                  Text(
                    '$completed of $total steps',
                    style: const TextStyle(
                      color: PinkTheme.roseDark,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: LinearProgressIndicator(
                  value: progress,
                  minHeight: 8,
                  backgroundColor: const Color(0xFFEFE5E8),
                  valueColor: const AlwaysStoppedAnimation<Color>(PinkTheme.primaryPink),
                ),
              ),
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      remaining == 0 && total > 0
                          ? 'All gentle steps finished for today'
                          : '$remaining gentle steps left for today',
                      style: const TextStyle(fontSize: 12, color: PinkTheme.textMuted),
                    ),
                  ),
                  TextButton.icon(
                    onPressed: onAddStep,
                    icon: const Icon(Icons.add, size: 16),
                    label: const Text('Add step'),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        if (scoped.isEmpty)
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: PinkTheme.card,
              borderRadius: BorderRadius.circular(22),
              border: Border.all(color: PinkTheme.border),
            ),
            child: Column(
              children: [
                Text(
                  'No $routineTime steps yet.',
                  style: const TextStyle(color: PinkTheme.textMuted),
                ),
                const SizedBox(height: 10),
                FilledButton(
                  onPressed: onAddStep,
                  style: FilledButton.styleFrom(
                    backgroundColor: PinkTheme.primaryPink,
                    shape: const StadiumBorder(),
                  ),
                  child: const Text('+ Add Step'),
                ),
              ],
            ),
          )
        else
          ...scoped.asMap().entries.map((entry) {
            final index = entry.key;
            final doc = entry.value;
            final data = doc.data();
            final done = data['completed'] == true;
            final category = data['category']?.toString() ?? 'Cleanser';
            final title = data['title']?.toString() ?? '';
            final note = data['note']?.toString() ?? '';

            return Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              decoration: BoxDecoration(
                color: PinkTheme.card,
                borderRadius: BorderRadius.circular(22),
                border: Border.all(color: PinkTheme.border),
              ),
              child: Row(
                children: [
                  GestureDetector(
                    onTap: () => doc.reference.update({
                      'completed': !done,
                      'updatedAt': FieldValue.serverTimestamp(),
                    }),
                    child: Container(
                      width: 28,
                      height: 28,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: done ? PinkTheme.primaryPink : const Color(0xFFF3ECEE),
                      ),
                      child: done
                          ? const Icon(Icons.check, size: 16, color: Colors.white)
                          : Text(
                              '${index + 1}',
                              style: const TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                                color: PinkTheme.textMuted,
                              ),
                            ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Container(
                    width: 48,
                    height: 48,
                    decoration: BoxDecoration(
                      color: PinkTheme.categoryBackdrop(category),
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: const Icon(
                      Icons.spa_outlined,
                      color: PinkTheme.roseDark,
                      size: 22,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'STEP ${index + 1} · ${category.toUpperCase()}',
                          style: const TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w700,
                            color: PinkTheme.roseDark,
                            letterSpacing: 0.6,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontWeight: FontWeight.w700,
                            color: done ? PinkTheme.textMuted : PinkTheme.textPrimary,
                          ),
                        ),
                        if (note.isNotEmpty)
                          Text(
                            note,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontSize: 12,
                              color: PinkTheme.textMuted,
                            ),
                          ),
                      ],
                    ),
                  ),
                  Checkbox(
                    value: done,
                    activeColor: PinkTheme.primaryPink,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
                    onChanged: (_) => doc.reference.update({
                      'completed': !done,
                      'updatedAt': FieldValue.serverTimestamp(),
                    }),
                  ),
                ],
              ),
            );
          }),
        const SizedBox(height: 12),
        const Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.favorite_border, size: 16, color: PinkTheme.primaryPink),
            SizedBox(width: 6),
            Text(
              "Consistency is your skin's best friend.",
              style: TextStyle(fontSize: 12, color: PinkTheme.textMuted),
            ),
          ],
        ),
      ],
    );
  }
}

class _TimeTabButton extends StatelessWidget {
  const _TimeTabButton({
    required this.label,
    required this.icon,
    required this.active,
    required this.onTap,
  });

  final String label;
  final IconData icon;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        height: 44,
        decoration: BoxDecoration(
          color: active ? Colors.white : Colors.transparent,
          borderRadius: BorderRadius.circular(14),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              icon,
              size: 18,
              color: active ? PinkTheme.roseDark : PinkTheme.textMuted,
            ),
            const SizedBox(width: 6),
            Text(
              label,
              style: TextStyle(
                fontWeight: FontWeight.w600,
                color: active ? PinkTheme.roseDark : PinkTheme.textMuted,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
