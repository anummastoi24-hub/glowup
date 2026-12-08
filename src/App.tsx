import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { BookOpen, Home, ListChecks, Plus, Sparkles, User as UserIcon } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlowHomeScreen } from './components/GlowHomeScreen';
import { GlowupBrandMark } from './components/GlowupBrandMark';
import { AddProductModal, AddRoutineStepModal } from './components/GlowupModals';
import { JournalScreen } from './components/JournalScreen';
import { ProductsScreen } from './components/ProductsScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { RoutineScreen } from './components/RoutineScreen';
import { auth } from './firebase';
import { ensureUserProfile } from './services/firestoreTasks';
import {
  createJournalEntryInFirestore,
  createProductInFirestore,
  createRoutineStepInFirestore,
  deleteJournalEntryInFirestore,
  deleteProductInFirestore,
  deleteRoutineStepInFirestore,
  fetchUserSkinType,
  seedStarterGlowupInFirestore,
  subscribeToJournalEntries,
  subscribeToProducts,
  subscribeToRoutineSteps,
  toggleProductInRoutineInFirestore,
  toggleRoutineStepInFirestore,
} from './services/glowupFirestore';
import { formatIsoDate } from './utils/dateUtils';
import {
  createGlowupId,
  generateDemoJournalEntries,
  generateDemoProducts,
  generateDemoRoutineSteps,
  getInitials,
  GLOW_NOTES,
  type JournalEntry,
  type JournalInput,
  type ProductInput,
  type RoutineStep,
  type RoutineStepInput,
  type RoutineTime,
  type SkincareProduct,
  type SkinType,
} from './utils/glowupUtils';

type AppTab = 'home' | 'routine' | 'products' | 'journal' | 'profile';

const NAV_TABS: { key: AppTab; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'routine', label: 'Routine' },
  { key: 'products', label: 'Products' },
  { key: 'journal', label: 'Journal' },
  { key: 'profile', label: 'Profile' },
];

function GlowupAppContent() {
  const todayIso = useMemo(() => formatIsoDate(new Date()), []);
  const isAutostartDemo = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [authReady, setAuthReady] = useState(isAutostartDemo);
  const [user, setUser] = useState<User | null>(null);
  const [demoMode, setDemoMode] = useState(isAutostartDemo);
  const [customDisplayName, setCustomDisplayName] = useState<string | null>(null);
  const [skinType, setSkinType] = useState<SkinType>('Combination');

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [routineTime, setRoutineTime] = useState<RoutineTime>('morning');
  const [glowNoteIndex, setGlowNoteIndex] = useState(0);

  const [steps, setSteps] = useState<RoutineStep[]>(() =>
    isAutostartDemo ? generateDemoRoutineSteps() : [],
  );
  const [products, setProducts] = useState<SkincareProduct[]>(() =>
    isAutostartDemo ? generateDemoProducts() : [],
  );
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    isAutostartDemo ? generateDemoJournalEntries(todayIso) : [],
  );
  const [loadingData, setLoadingData] = useState(false);
  const [firestoreError, setFirestoreError] = useState<Error | null>(null);

  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isAddStepOpen, setIsAddStepOpen] = useState(false);

  if (firestoreError) {
    throw firestoreError;
  }

  useEffect(() => {
    if (isAutostartDemo) return;
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setCustomDisplayName(firebaseUser?.displayName || null);
      setAuthReady(true);
      if (firebaseUser) {
        setDemoMode(false);
        void ensureUserProfile(firebaseUser)
          .then(() => fetchUserSkinType(firebaseUser.uid))
          .then((loadedSkin) => setSkinType(loadedSkin))
          .catch((err) => {
            setFirestoreError(err instanceof Error ? err : new Error(String(err)));
          });
      } else {
        setSteps([]);
        setProducts([]);
        setJournalEntries([]);
      }
    });
    return unsubscribe;
  }, [isAutostartDemo]);

  useEffect(() => {
    if (!authReady || !user || demoMode) return;
    setLoadingData(true);
    let stepsDone = false;
    let prodDone = false;
    const checkDone = () => {
      if (stepsDone && prodDone) setLoadingData(false);
    };

    const unsubSteps = subscribeToRoutineSteps(
      user.uid,
      (loaded) => {
        setSteps(loaded);
        stepsDone = true;
        checkDone();
      },
      (err) => {
        setLoadingData(false);
        setFirestoreError(err);
      },
    );

    const unsubProducts = subscribeToProducts(
      user.uid,
      (loaded) => {
        setProducts(loaded);
        prodDone = true;
        checkDone();
      },
      (err) => {
        setLoadingData(false);
        setFirestoreError(err);
      },
    );

    const unsubJournal = subscribeToJournalEntries(
      user.uid,
      (loaded) => setJournalEntries(loaded),
      (err) => setFirestoreError(err),
    );

    return () => {
      unsubSteps();
      unsubProducts();
      unsubJournal();
    };
  }, [authReady, user, demoMode]);

  const handleToggleStep = async (step: RoutineStep) => {
    if (demoMode) {
      setSteps((prev) =>
        prev.map((s) => (s.id === step.id ? { ...s, completed: !s.completed } : s)),
      );
      return;
    }
    if (!user) return;
    await toggleRoutineStepInFirestore(user.uid, step.id, !step.completed);
  };

  const handleDeleteStep = async (step: RoutineStep) => {
    if (demoMode) {
      setSteps((prev) => prev.filter((s) => s.id !== step.id));
      return;
    }
    if (!user) return;
    await deleteRoutineStepInFirestore(user.uid, step.id);
  };

  const handleAddStep = async (input: RoutineStepInput) => {
    const nextOrder =
      steps.filter((s) => s.timeOfDay === input.timeOfDay).length + 1;
    if (demoMode) {
      setSteps((prev) => [
        ...prev,
        {
          id: createGlowupId('step'),
          ownerId: 'demo_user',
          stepOrder: nextOrder,
          completed: false,
          ...input,
        },
      ]);
      return;
    }
    if (!user) return;
    await createRoutineStepInFirestore(user.uid, input, nextOrder);
  };

  const handleAddProduct = async (input: ProductInput) => {
    if (demoMode) {
      setProducts((prev) => [
        {
          id: createGlowupId('prod'),
          ownerId: 'demo_user',
          ...input,
        },
        ...prev,
      ]);
      return;
    }
    if (!user) return;
    await createProductInFirestore(user.uid, input);
  };

  const handleToggleProductRoutine = async (product: SkincareProduct) => {
    if (demoMode) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, addedToRoutine: !p.addedToRoutine } : p,
        ),
      );
      return;
    }
    if (!user) return;
    await toggleProductInRoutineInFirestore(user.uid, product.id, !product.addedToRoutine);
  };

  const handleDeleteProduct = async (product: SkincareProduct) => {
    if (demoMode) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      return;
    }
    if (!user) return;
    await deleteProductInFirestore(user.uid, product.id);
  };

  const handleCreateJournal = async (input: JournalInput) => {
    if (demoMode) {
      setJournalEntries((prev) => [
        {
          id: createGlowupId('journal'),
          ownerId: 'demo_user',
          ...input,
        },
        ...prev,
      ]);
      return;
    }
    if (!user) return;
    await createJournalEntryInFirestore(user.uid, input);
  };

  const handleDeleteJournal = async (entry: JournalEntry) => {
    if (demoMode) {
      setJournalEntries((prev) => prev.filter((e) => e.id !== entry.id));
      return;
    }
    if (!user) return;
    await deleteJournalEntryInFirestore(user.uid, entry.id);
  };

  const handleLoadStarter = async () => {
    if (demoMode) {
      setSteps(generateDemoRoutineSteps());
      setProducts(generateDemoProducts());
      return;
    }
    if (!user) return;
    await seedStarterGlowupInFirestore(user.uid);
  };

  const handleSignOut = async () => {
    if (demoMode) {
      setDemoMode(false);
      setSteps([]);
      setProducts([]);
      setJournalEntries([]);
      return;
    }
    await signOut(auth);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FDF8F8] flex items-center justify-center">
        <div
          aria-label="Loading"
          className="w-8 h-8 rounded-full border-2 border-[#EFE0E5] border-t-[#D48698] animate-spin"
        />
      </div>
    );
  }

  if (!user && !demoMode) {
    return <AuthScreen />;
  }

  const displayName =
    customDisplayName ||
    (demoMode ? 'Anila Balouch' : user?.displayName || user?.email?.split('@')[0] || 'Beautiful');

  return (
    <div className="min-h-screen bg-[#FDF8F8] text-[#2D2226]">
      {/* Desktop Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="hidden lg:flex max-w-5xl mx-auto items-center justify-between gap-8 px-8 pt-7 pb-5">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="shrink-0"
          aria-label="GlowUp Home"
        >
          <GlowupBrandMark />
        </button>

        <nav aria-label="Main navigation" className="flex items-center gap-7">
          {NAV_TABS.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                aria-current={active ? 'page' : undefined}
                className={`py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'text-[#A8586D] border-[#D48698]'
                    : 'text-[#736168] border-transparent hover:text-[#2D2226]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setIsAddProductOpen(true)}
            className="h-11 px-5 rounded-full bg-[#D48698] text-white text-sm font-semibold shadow-[0_10px_22px_-6px_rgba(212,134,152,0.52)] hover:bg-[#C67286] transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Product</span>
          </button>
        </div>
      </header>

      {/* Mobile Home Header (shows GlowUp + Avatar pill, matching screenshot 1) */}
      {activeTab === 'home' && (
        <header className="lg:hidden flex items-center justify-between px-5 pt-5 pb-2">
          <GlowupBrandMark />
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            aria-label="Open profile"
            className="w-11 h-11 rounded-full bg-[#F8EAEF] border border-[#EED9E0] text-xs font-bold text-[#2D2226] flex items-center justify-center shrink-0"
          >
            {getInitials(displayName)}
          </button>
        </header>
      )}

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-5 pt-4 pb-24 sm:px-8 lg:pt-3 lg:pb-14">
        {activeTab === 'home' && (
          <GlowHomeScreen
            displayName={displayName}
            steps={steps}
            products={products}
            glowNoteIndex={glowNoteIndex}
            onNextGlowNote={() => setGlowNoteIndex((i) => (i + 1) % GLOW_NOTES.length)}
            onNavigateRoutine={(time) => {
              if (time) setRoutineTime(time);
              setActiveTab('routine');
            }}
            onNavigateProducts={() => setActiveTab('products')}
            onOpenAddProduct={() => setIsAddProductOpen(true)}
            onLoadStarter={!demoMode ? handleLoadStarter : undefined}
            isLoadingData={loadingData}
          />
        )}

        {activeTab === 'routine' && (
          <RoutineScreen
            routineTime={routineTime}
            onChangeTime={setRoutineTime}
            steps={steps}
            onToggleStep={handleToggleStep}
            onDeleteStep={handleDeleteStep}
            onOpenAddStep={() => setIsAddStepOpen(true)}
          />
        )}

        {activeTab === 'products' && (
          <ProductsScreen
            products={products}
            onToggleAddedToRoutine={handleToggleProductRoutine}
            onDeleteProduct={handleDeleteProduct}
            onOpenAddProduct={() => setIsAddProductOpen(true)}
          />
        )}

        {activeTab === 'journal' && (
          <JournalScreen
            todayIso={todayIso}
            entries={journalEntries}
            onCreateEntry={handleCreateJournal}
            onDeleteEntry={handleDeleteJournal}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileScreen
            user={user}
            demoMode={demoMode}
            displayName={displayName}
            skinType={skinType}
            routineCount={steps.length}
            productCount={products.length}
            onProfileUpdated={(nextName, nextSkin) => {
              setCustomDisplayName(nextName);
              setSkinType(nextSkin);
            }}
            onLoadStarter={handleLoadStarter}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      {/* Mobile Fixed 5-Tab Bottom Navigation Bar (64px height = ~7.6% of 844px mobile height) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-[#F2E5E9] grid grid-cols-5 items-center px-1"
      >
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className={`h-12 flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
            activeTab === 'home' ? 'text-[#A8586D]' : 'text-[#736168]'
          }`}
        >
          <span
            className={`w-8 h-7 rounded-full flex items-center justify-center ${
              activeTab === 'home' ? 'bg-[#F8EAEF]' : ''
            }`}
          >
            <Home className="w-4 h-4" />
          </span>
          <span className="text-[10.5px] font-semibold">Home</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('routine')}
          aria-current={activeTab === 'routine' ? 'page' : undefined}
          className={`h-12 flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
            activeTab === 'routine' ? 'text-[#A8586D]' : 'text-[#736168]'
          }`}
        >
          <span
            className={`w-8 h-7 rounded-full flex items-center justify-center ${
              activeTab === 'routine' ? 'bg-[#F8EAEF]' : ''
            }`}
          >
            <ListChecks className="w-4 h-4" />
          </span>
          <span className="text-[10.5px] font-semibold">Routine</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('products')}
          aria-current={activeTab === 'products' ? 'page' : undefined}
          className={`h-12 flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
            activeTab === 'products' ? 'text-[#A8586D]' : 'text-[#736168]'
          }`}
        >
          <span
            className={`w-8 h-7 rounded-full flex items-center justify-center ${
              activeTab === 'products' ? 'bg-[#F8EAEF]' : ''
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="text-[10.5px] font-semibold">Products</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('journal')}
          aria-current={activeTab === 'journal' ? 'page' : undefined}
          className={`h-12 flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
            activeTab === 'journal' ? 'text-[#A8586D]' : 'text-[#736168]'
          }`}
        >
          <span
            className={`w-8 h-7 rounded-full flex items-center justify-center ${
              activeTab === 'journal' ? 'bg-[#F8EAEF]' : ''
            }`}
          >
            <BookOpen className="w-4 h-4" />
          </span>
          <span className="text-[10.5px] font-semibold">Journal</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          aria-current={activeTab === 'profile' ? 'page' : undefined}
          className={`h-12 flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
            activeTab === 'profile' ? 'text-[#A8586D]' : 'text-[#736168]'
          }`}
        >
          <span
            className={`w-8 h-7 rounded-full flex items-center justify-center ${
              activeTab === 'profile' ? 'bg-[#F8EAEF]' : ''
            }`}
          >
            <UserIcon className="w-4 h-4" />
          </span>
          <span className="text-[10.5px] font-semibold">Profile</span>
        </button>
      </nav>

      {isAddProductOpen && (
        <AddProductModal
          onClose={() => setIsAddProductOpen(false)}
          onSave={handleAddProduct}
        />
      )}

      {isAddStepOpen && (
        <AddRoutineStepModal
          defaultTime={routineTime}
          onClose={() => setIsAddStepOpen(false)}
          onSave={handleAddStep}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GlowupAppContent />
    </ErrorBoundary>
  );
}
