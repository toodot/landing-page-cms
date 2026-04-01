import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
  Share,
  Platform,
} from 'react-native';
import {
  List,
  Text,
  IconButton,
  Button,
  Divider,
  ActivityIndicator,
} from 'react-native-paper';
import RNFS from 'react-native-fs';

export interface ExportFile {
  id: string;
  filename: string;
  type: string;
  size: string;
  created: string;
  toolName: string;
  rowCount?: number;
}

interface ResultsScreenProps {
  navigation: any;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ navigation }) => {
  const [exports, setExports] = useState<ExportFile[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchExports();
  }, []);

  const fetchExports = async () => {
    try {
      // Mock API - replace with actual endpoint
      const mockExports: ExportFile[] = [
        {
          id: '1',
          filename: 'export_20260327.csv',
          type: 'CSV',
          size: '15 KB',
          created: '10:30 AM Today',
          toolName: 'Broadcast Results',
          rowCount: 245,
        },
        {
          id: '2',
          filename: 'comments_export.csv',
          type: 'CSV',
          size: '125 KB',
          created: 'Mar 25, 2026',
          toolName: 'Comment Data',
          rowCount: 1500,
        },
        {
          id: '3',
          filename: 'analytics_report.csv',
          type: 'CSV',
          size: '42 KB',
          created: 'Mar 24, 2026',
          toolName: 'Weekly Summary',
          rowCount: 89,
        },
      ];
      setExports(mockExports);
    } catch (error) {
      console.error('Failed to fetch exports:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchExports();
    setRefreshing(false);
  };

  const downloadFile = async (fileData: ExportFile) => {
    setLoading(true);
    try {
      // Mock download URL - replace with actual endpoint
      const downloadUrl = `https://api.openclaw.com/download/${fileData.id}`;
      const downloadDest = `${RNFS.DocumentDirectoryPath}/${fileData.filename}`;

      const options = {
        fromUrl: downloadUrl,
        toFile: downloadDest,
        background: true,
        discretionary: true,
        progress: (res: any) => {
          const progress = (res.bytesWritten / res.contentLength) * 100;
          console.log(`Download progress: ${progress}%`);
        },
      };

      const result = await RNFS.downloadFile(options).promise;

      if (result.statusCode === 200) {
        Alert.alert('Success', 'File downloaded successfully');
      } else {
        Alert.alert('Error', `Download failed: ${result.statusCode}`);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to download file');
    } finally {
      setLoading(false);
    }
  };

  const shareFile = async (fileData: ExportFile) => {
    try {
      const filePath = `${RNFS.DocumentDirectoryPath}/${fileData.filename}`;
      const exists = await RNFS.exists(filePath);

      if (!exists) {
        Alert.alert('Info', 'Please download the file first');
        return;
      }

      await Share.share({
        url: Platform.OS === 'ios' ? filePath : `file://${filePath}`,
        message: `Sharing ${fileData.filename} from OpenClaw`,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share file');
    }
  };

  const deleteFile = (fileId: string) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this file?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setExports((prev) => prev.filter((exp) => exp.id !== fileId));
          // TODO: API call to delete
        },
      },
    ]);
  };

  const renderExport = ({ item }: { item: ExportFile }) => (
    <View>
      <List.Item
        title={item.filename}
        description={`${item.toolName} • ${item.size} • ${item.rowCount} rows`}
        left={(props) => (
          <IconButton.Icon
            {...props}
            icon="file-delimited"
            size={24}
            color="#4F46E5"
          />
        )}
        right={(props) => (
          <View style={styles.actions}>
            <IconButton
              {...props}
              icon="download"
              size={20}
              onPress={() => downloadFile(item)}
              disabled={loading}
            />
            <IconButton
              {...props}
              icon="share-variant"
              size={20}
              onPress={() => shareFile(item)}
            />
            <IconButton
              {...props}
              icon="delete"
              size={20}
              onPress={() => deleteFile(item.id)}
            />
          </View>
        )}
      />
      <Divider />
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={exports}
        renderItem={renderExport}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No exports yet</Text>
          </View>
        }
      />

      <View style={styles.filters}>
        <Button
          mode="outlined"
          onPress={() => {}}
          style={styles.filterButton}
        >
          Filter by Date
        </Button>
        <Button
          mode="outlined"
          onPress={() => {}}
          style={styles.filterButton}
        >
          Sort by Size
        </Button>
      </View>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  list: {
    paddingVertical: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  empty: {
    padding: 48,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
  },
  filters: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  filterButton: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ResultsScreen;