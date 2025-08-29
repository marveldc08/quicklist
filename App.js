import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  Button, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  Modal 
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [task, setTask] = useState('');
  const [items, setItems] = useState([]);
  const [highlightedId, setHighlightedId] = useState(null);
  const [showCongrats, setShowCongrats] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem('quicklist');
      if (saved) setItems(JSON.parse(saved));
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('quicklist', JSON.stringify(items));
  }, [items]);

  const add = () => {
    if (!task.trim()) return;
    const newTask = { id: Date.now().toString(), text: task.trim(), done: false };
    setItems(prev => [newTask, ...prev]);
    setTask('');
    setHighlightedId(newTask.id);

    // Clear highlight after 2s
    setTimeout(() => setHighlightedId(null), 2000);
  };

  const toggle = (id) => {
    setItems(prev => prev.map(it => it.id === id ? { ...it, done: !it.done } : it));
  };

  const markDone = (id) => {
    setItems(prev => prev.map(it => it.id === id ? { ...it, done: true } : it));
  };

  const remove = (id) => {
    setItems(prev => prev.filter(it => it.id !== id));
  };

  const completed = items.filter(it => it.done).length;

  // Show Congrats if all tasks are done
  useEffect(() => {
    if (items.length > 0 && completed === items.length) {
      setShowCongrats(true);
    } else {
      setShowCongrats(false);
    }
  }, [completed, items.length]);

  // Close Congrats and reset tasks
  const closeCongrats = () => {
    setShowCongrats(false);
    setItems([]); // reset list
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>QuickList ✅</Text>

        {/* Progress Bar */}
        {items.length > 0 && (
          <View style={styles.progressWrapper}>
            <View style={[styles.progressBar, { width: `${(completed / items.length) * 100}%` }]} />
            <Text style={styles.progressText}>
              {completed}/{items.length} done
            </Text>
          </View>
        )}

        {/* Input */}
        <View style={styles.row}>
          <TextInput
            style={styles.input}
            placeholder="Add a task"
            value={task}
            onChangeText={setTask}
            onSubmitEditing={add}
          />
          <Button title="Add" onPress={add} />
        </View>

        {/* Task List */}
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View
              style={[
                styles.card,
                item.id === highlightedId && styles.highlightCard
              ]}
            >
              <TouchableOpacity onPress={() => toggle(item.id)} style={{ flex: 1 }}>
                <Text style={[styles.text, item.done && styles.done]}>{item.text}</Text>
              </TouchableOpacity>

              {/* Done button */}
              {!item.done && (
                <TouchableOpacity style={styles.doneBtn} onPress={() => markDone(item.id)}>
                  <Text style={styles.doneBtnText}>Done</Text>
                </TouchableOpacity>
              )}

              {/* Delete button */}
              <TouchableOpacity style={styles.delBtn} onPress={() => remove(item.id)}>
                <Text style={styles.delBtnText}>❌</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No tasks yet 🚀</Text>}
        />

        {/* Congrats Modal */}
        <Modal
          transparent
          visible={showCongrats}
          animationType="fade"
        >
          <View style={styles.overlay}>
            <View style={styles.congratsCard}>
              {/* Close Button */}
              <TouchableOpacity style={styles.closeBtn} onPress={closeCongrats}>
                <Text style={styles.closeBtnText}>❌</Text>
              </TouchableOpacity>

              <Text style={styles.congratsEmoji}>😊🎉</Text>
              <Text style={styles.congratsText}>All tasks completed! Great job! 💪</Text>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f9f9f9' },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 16, textAlign: 'center' },

  row: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 12 },
  input: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, backgroundColor: 'white' },

  // Task Card
  card: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 12, 
    borderRadius: 10, 
    backgroundColor: 'white', 
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2
  },
  highlightCard: { backgroundColor: '#e0ffe0' },

  text: { fontSize: 16 },
  done: { textDecorationLine: 'line-through', color: 'gray' },
  empty: { textAlign: 'center', color: 'gray', marginTop: 32 },

  // Progress Bar
  progressWrapper: {
    height: 20,
    backgroundColor: '#eee',
    borderRadius: 10,
    marginBottom: 16,
    overflow: 'hidden',
    justifyContent: 'center'
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#4caf50',
    position: 'absolute',
    left: 0,
    top: 0
  },
  progressText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#333'
  },

  // Buttons
  doneBtn: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 6
  },
  doneBtnText: { color: 'white', fontWeight: '600' },
  delBtn: { paddingHorizontal: 6 },
  delBtnText: { fontSize: 18 },

  // Congrats overlay
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  congratsCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    width: '80%',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 5
  },
  congratsEmoji: { fontSize: 40, marginBottom: 10 },
  congratsText: { fontSize: 18, fontWeight: '600', textAlign: 'center' },

  // Close button inside card
  closeBtn: {
    position: 'absolute',
    top: 10,
    right: 10
  },
  closeBtnText: { fontSize: 18 }
});
