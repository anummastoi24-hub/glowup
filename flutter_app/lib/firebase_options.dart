import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_core/firebase_core.dart';

class DefaultFirebaseOptions {
  static const String firestoreDatabaseId = 'ai-studio-580b4aa0-97e0-4136-8a48-b569f3335c05';

  static const FirebaseOptions currentPlatform = FirebaseOptions(
    apiKey: 'AIzaSyDVKKW2j_eamXwKY4PBLI6lAguZYUHZ-ho',
    appId: '1:420566645466:web:b0aa8d195bf57728f643e3',
    messagingSenderId: '420566645466',
    projectId: 'atlantean-athlete-0v9wh',
    authDomain: 'atlantean-athlete-0v9wh.firebaseapp.com',
    storageBucket: 'atlantean-athlete-0v9wh.firebasestorage.app',
  );

  static FirebaseFirestore get db => FirebaseFirestore.instanceFor(
        app: Firebase.app(),
        databaseId: firestoreDatabaseId,
      );
}
