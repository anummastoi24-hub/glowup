import 'dart:async';
import 'package:flutter/material.dart';
import '../theme/pink_theme.dart';

enum FocusTimerMode { focus, shortBreak, longBreak }

class FocusScreen extends StatefulWidget {
  const FocusScreen({
    super.key,
    required this.totalTasks,
    required this.completedTasks,
    required this.highPriorityPending,
  });

  final int totalTasks;
  final int completedTasks;
  final int highPriorityPending;

  @override
  State<FocusScreen> createState() => _FocusScreenState();
}

class _FocusScreenState extends State<FocusScreen> {
  static const Map<FocusTimerMode, int> _durations = {
    FocusTimerMode.focus: 25 * 60,
    FocusTimerMode.shortBreak: 5 * 60,
    FocusTimerMode.longBreak: 15 * 60,
  };

  static const Map<FocusTimerMode, String> _labels = {
    FocusTimerMode.focus: 'Focus 25m',
    FocusTimerMode.shortBreak: 'Break 5m',
    FocusTimerMode.longBreak: 'Rest 15m',
  };

  FocusTimerMode _mode = FocusTimerMode.focus;
  int _remaining = 25 * 60;
  bool _running = false;
  int _completedSessions = 0;
  Timer? _timer;

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _selectMode(FocusTimerMode nextMode) {
    _timer?.cancel();
    setState(() {
      _mode = nextMode;
      _remaining = _durations[nextMode]!;
      _running = false;
    });
  }

  void _toggleRunning() {
    if (_running) {
      _timer?.cancel();
      setState(() => _running = false);
      return;
    }

    setState(() => _running = true);
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      if (_remaining <= 1) {
        timer.cancel();
        setState(() {
          _remaining = 0;
          _running = false;
          if (_mode == FocusTimerMode.focus) {
            _completedSessions += 1;
          }
        });
      } else {
        setState(() => _remaining -= 1);
      }
    });
  }

  void _reset() {
    _timer?.cancel();
    setState(() {
      _remaining = _durations[_mode]!;
      _running = false;
    });
  }

  String _formatClock(int totalSeconds) {
    final mins = (totalSeconds ~/ 60).toString().padLeft(2, '0');
    final secs = (totalSeconds % 60).toString().padLeft(2, '0');
    return '$mins:$secs';
  }

  @override
  Widget build(BuildContext context) {
    final total = _durations[_mode]!;
    final progress = total == 0 ? 0.0 : (total - _remaining) / total;
    final pendingTasks = (widget.totalTasks - widget.completedTasks).clamp(0, widget.totalTasks);
    final completionRate = widget.totalTasks == 0
        ? 0
        : ((widget.completedTasks / widget.totalTasks) * 100).round();

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
      children: [
        Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: PinkTheme.card,
            borderRadius: BorderRadius.circular(28),
            boxShadow: [
              BoxShadow(
                color: PinkTheme.primaryPink.withValues(alpha: 0.08),
                blurRadius: 24,
                offset: const Offset(0, 10),
              ),
            ],
          ),
          child: Column(
            children: [
              Wrap(
                spacing: 8,
                runSpacing: 8,
                alignment: WrapAlignment.center,
                children: FocusTimerMode.values.map((m) {
                  final active = _mode == m;
                  return ChoiceChip(
                    label: Text(_labels[m]!),
                    selected: active,
                    onSelected: (_) => _selectMode(m),
                    selectedColor: PinkTheme.primaryPink,
                    backgroundColor: PinkTheme.canvas,
                    labelStyle: TextStyle(
                      color: active ? Colors.white : PinkTheme.textMuted,
                      fontWeight: FontWeight.w600,
                      fontSize: 12,
                    ),
                    shape: const StadiumBorder(),
                    side: BorderSide(
                      color: active ? PinkTheme.primaryPink : PinkTheme.border,
                    ),
                  );
                }).toList(),
              ),
              const SizedBox(height: 28),
              SizedBox(
                width: 180,
                height: 180,
                child: Stack(
                  alignment: Alignment.center,
                  children: [
                    SizedBox(
                      width: 180,
                      height: 180,
                      child: CircularProgressIndicator(
                        value: progress.clamp(0.0, 1.0),
                        strokeWidth: 10,
                        backgroundColor: PinkTheme.softPink,
                        valueColor: const AlwaysStoppedAnimation<Color>(
                          PinkTheme.primaryPink,
                        ),
                      ),
                    ),
                    Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          _formatClock(_remaining),
                          style: const TextStyle(
                            fontSize: 34,
                            fontWeight: FontWeight.w700,
                            color: PinkTheme.textPrimary,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          _running ? 'In session' : 'Ready',
                          style: const TextStyle(
                            fontSize: 12,
                            color: PinkTheme.textMuted,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),
              Wrap(
                spacing: 12,
                runSpacing: 8,
                alignment: WrapAlignment.center,
                children: [
                  FilledButton.icon(
                    onPressed: _toggleRunning,
                    style: FilledButton.styleFrom(
                      backgroundColor: PinkTheme.primaryPink,
                      minimumSize: const Size(128, 48),
                      shape: const StadiumBorder(),
                    ),
                    icon: Icon(_running ? Icons.pause : Icons.play_arrow),
                    label: Text(_running ? 'Pause' : 'Start'),
                  ),
                  OutlinedButton.icon(
                    onPressed: _reset,
                    style: OutlinedButton.styleFrom(
                      foregroundColor: PinkTheme.textMuted,
                      side: const BorderSide(color: PinkTheme.border),
                      minimumSize: const Size(112, 48),
                      shape: const StadiumBorder(),
                    ),
                    icon: const Icon(Icons.refresh),
                    label: const Text('Reset'),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Text(
                'Completed focus sessions today: $_completedSessions',
                style: const TextStyle(fontSize: 12, color: PinkTheme.textMuted),
              ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        Container(
          padding: const EdgeInsets.all(22),
          decoration: BoxDecoration(
            color: PinkTheme.card,
            borderRadius: BorderRadius.circular(24),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Task Progress',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: PinkTheme.textPrimary,
                ),
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Completion Rate',
                    style: TextStyle(fontSize: 13, color: PinkTheme.textMuted),
                  ),
                  Text(
                    '$completionRate%',
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: PinkTheme.primaryPink,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: LinearProgressIndicator(
                  value: widget.totalTasks == 0
                      ? 0
                      : widget.completedTasks / widget.totalTasks,
                  minHeight: 10,
                  backgroundColor: PinkTheme.softPink,
                  valueColor: const AlwaysStoppedAnimation<Color>(PinkTheme.primaryPink),
                ),
              ),
              const SizedBox(height: 16),
              _StatLine(label: 'Total Tasks', value: '${widget.totalTasks}'),
              _StatLine(label: 'Completed', value: '${widget.completedTasks}'),
              _StatLine(label: 'Pending', value: '$pendingTasks'),
              _StatLine(label: 'High Priority Pending', value: '${widget.highPriorityPending}'),
            ],
          ),
        ),
      ],
    );
  }
}

class _StatLine extends StatelessWidget {
  const _StatLine({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: PinkTheme.textMuted)),
          Text(
            value,
            style: const TextStyle(
              fontWeight: FontWeight.w700,
              color: PinkTheme.textPrimary,
            ),
          ),
        ],
      ),
    );
  }
}
