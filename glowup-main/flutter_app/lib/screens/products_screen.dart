import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import '../theme/pink_theme.dart';

class ProductsScreen extends StatefulWidget {
  const ProductsScreen({
    super.key,
    required this.products,
    required this.onAddProduct,
  });

  final List<QueryDocumentSnapshot<Map<String, dynamic>>> products;
  final VoidCallback onAddProduct;

  @override
  State<ProductsScreen> createState() => _ProductsScreenState();
}

class _ProductsScreenState extends State<ProductsScreen> {
  String _selectedCategory = 'All';
  static const List<String> _categories = [
    'All',
    'Cleanser',
    'Toner',
    'Serum',
    'Moisturizer',
    'Sunscreen',
  ];

  @override
  Widget build(BuildContext context) {
    final filtered = _selectedCategory == 'All'
        ? widget.products
        : widget.products
            .where((d) => d.data()['category'] == _selectedCategory)
            .toList();

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
      children: [
        const Text(
          'My Products',
          style: TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.w700,
            color: PinkTheme.textPrimary,
          ),
        ),
        const SizedBox(height: 4),
        const Text(
          'Your little skincare collection',
          style: TextStyle(color: PinkTheme.textMuted),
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
                width: 42,
                height: 42,
                decoration: BoxDecoration(
                  color: PinkTheme.softPink,
                  borderRadius: BorderRadius.circular(14),
                ),
                child: const Icon(Icons.auto_awesome, color: PinkTheme.primaryPink),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${widget.products.length} products',
                      style: const TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 16,
                      ),
                    ),
                    const Text(
                      'in your glow cabinet',
                      style: TextStyle(fontSize: 12, color: PinkTheme.textMuted),
                    ),
                  ],
                ),
              ),
              FilledButton.icon(
                onPressed: widget.onAddProduct,
                style: FilledButton.styleFrom(
                  backgroundColor: PinkTheme.primaryPink,
                  shape: const StadiumBorder(),
                ),
                icon: const Icon(Icons.add, size: 16),
                label: const Text('Add'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: _categories.map((cat) {
              final active = _selectedCategory == cat;
              return Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: Text(cat),
                  selected: active,
                  onSelected: (_) => setState(() => _selectedCategory = cat),
                  selectedColor: PinkTheme.primaryPink,
                  backgroundColor: PinkTheme.card,
                  labelStyle: TextStyle(
                    color: active ? Colors.white : PinkTheme.textMuted,
                    fontWeight: FontWeight.w600,
                    fontSize: 12,
                  ),
                  shape: const StadiumBorder(),
                  side: BorderSide(
                    color: active ? PinkTheme.primaryPink : PinkTheme.border,
                  ),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 16),
        if (filtered.isEmpty)
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: PinkTheme.card,
              borderRadius: BorderRadius.circular(22),
              border: Border.all(color: PinkTheme.border),
            ),
            child: const Center(
              child: Text(
                'No products in this category yet.',
                style: TextStyle(color: PinkTheme.textMuted),
              ),
            ),
          )
        else
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              mainAxisSpacing: 12,
              crossAxisSpacing: 12,
              childAspectRatio: 0.72,
            ),
            itemCount: filtered.length,
            itemBuilder: (context, index) {
              final doc = filtered[index];
              final data = doc.data();
              final category = data['category']?.toString() ?? 'Serum';
              final name = data['name']?.toString() ?? '';
              final brand = data['brand']?.toString() ?? '';
              final added = data['addedToRoutine'] == true;

              return Container(
                decoration: BoxDecoration(
                  color: PinkTheme.card,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: PinkTheme.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Container(
                      height: 112,
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: PinkTheme.categoryBackdrop(category),
                        borderRadius: const BorderRadius.vertical(
                          top: Radius.circular(19),
                        ),
                      ),
                      child: Stack(
                        children: [
                          Align(
                            alignment: Alignment.topLeft,
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                              decoration: BoxDecoration(
                                color: Colors.white.withValues(alpha: 0.9),
                                borderRadius: BorderRadius.circular(20),
                              ),
                              child: Text(
                                category,
                                style: const TextStyle(fontSize: 10.5),
                              ),
                            ),
                          ),
                          Align(
                            alignment: Alignment.topRight,
                            child: GestureDetector(
                              onTap: () => doc.reference.delete(),
                              child: const Icon(
                                Icons.delete_outline,
                                size: 18,
                                color: PinkTheme.textMuted,
                              ),
                            ),
                          ),
                          const Center(
                            child: Icon(
                              Icons.spa_outlined,
                              size: 36,
                              color: PinkTheme.roseDark,
                            ),
                          ),
                        ],
                      ),
                    ),
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.all(12),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  brand.toUpperCase(),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w700,
                                    color: PinkTheme.roseDark,
                                  ),
                                ),
                                const SizedBox(height: 3),
                                Text(
                                  name,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    fontSize: 13,
                                    fontWeight: FontWeight.w700,
                                    color: PinkTheme.textPrimary,
                                  ),
                                ),
                              ],
                            ),
                            GestureDetector(
                              onTap: () => doc.reference.update({
                                'addedToRoutine': !added,
                                'updatedAt': FieldValue.serverTimestamp(),
                              }),
                              child: Text(
                                added ? 'Added to routine' : '+ Add to routine',
                                style: const TextStyle(
                                  fontSize: 11.5,
                                  color: PinkTheme.textMuted,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        const SizedBox(height: 18),
        FilledButton.icon(
          onPressed: widget.onAddProduct,
          style: FilledButton.styleFrom(
            backgroundColor: PinkTheme.primaryPink,
            minimumSize: const Size.fromHeight(48),
            shape: const StadiumBorder(),
          ),
          icon: const Icon(Icons.add),
          label: const Text('Add New Product'),
        ),
      ],
    );
  }
}
