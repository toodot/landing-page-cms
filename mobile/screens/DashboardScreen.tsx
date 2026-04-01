import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import {
  Card,
  Text,
  IconButton,
  Chip,
  Switch,
  FAB,
} from 'react-native-paper';

export type ToolStatus = 'active' | 'paused' | 'completed' | 'error';

export interface Tool {
  id: string;
  name: string;
  type: 'broadcast' | 'comment-runner' | 'export' | 'custom';
  status: ToolStatus;
  lastRun: string;
  target?: string;
  stats?: string;
  description?: string;
}

interface DashboardScreenProps {
  navigation: any;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchTools();
  }, []);

  const fetchTools = async () => {
    try {
      // Mock API - replace with actual endpoint
      const mockTools: Tool[] = [
        {
          id: '1',
          name: 'Broadcast Tool',
          type: 'broadcast',
          status: 'active',
          lastRun: '12:45 PM',
          target: '@channel',
          stats: 'Sent to 48 users',
        },
        {
          id: '2',
          name: 'Comment Runner',
          type: 'comment-runner',
          status: 'paused',
          lastRun: '2h ago',
          stats: '150 comments processed',
        },
        {
          id: '3',
          name: 'Export Tool',
          type: 'export',
          status: 'completed',
          lastRun: '10:30 AM',
          stats: 'CSV ready for download',
        },
      ];
      setTools(mockTools);
    } catch (error) {
      console.error('Failed to fetch tools:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTools();
    setRefreshing(false);
  };

  const toggleToolStatus = async (toolId: string, newStatus: ToolStatus) => {
    setTools((prev) =>
      prev.map((tool) =>
        tool.id === toolId ? { ...tool, status: newStatus } : tool
      )
    );
    // TODO: API call to update status
  };

  const getStatusColor = (status: ToolStatus) => {
    switch (status) {
      case 'active':
        return '#10B981';
      case 'paused':
        return '#F59E0B';
      case 'completed':
        return '#4F46E5';
      case 'error':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStatusLabel = (status: ToolStatus) => {
    switch (status) {
      case 'active':
        return 'Running';
      case 'paused':
        return 'Paused';
      case 'completed':
        return 'Completed';
      case 'error':
        return 'Error';
      default:
        return status;
    }
  };

  const getIconForType = (type: Tool['type']) => {
    switch (type) {
      case 'broadcast':
        return 'bullhorn';
      case 'comment-runner':
        return 'chat-processing';
      case 'export':
        return 'file-document';
      default:
        return 'toolbox';
    }
  };

  const renderTool = ({ item }: { item: Tool }) => (
    <Card style={styles.card}>
      <Card.Title
        title={item.name}
        subtitle={`Last run: ${item.lastRun}`}
        left={(props) => (
          <IconButton.Icon
            {...props}
            icon={getIconForType(item.type)}
            size={24}
          />
        )}
        right={(props) => (
          <Switch
            value={item.status === 'active'}
            onValueChange={(value) =>
              toggleToolStatus(item.id, value ? 'active' : 'paused')
            }
            color="#4F46E5"
          />
        )}
      />
      <Card.Content>
        {item.target && (
          <Text style={styles.target}>Target: {item.target}</Text>
        )}
        {item.stats && (
          <Text style={styles.stats}>{item.stats}</Text>
        )}
        <Chip
          mode="outlined"
          textStyle={{ color: getStatusColor(item.status), fontSize: 12 }}
          style={{ borderColor: getStatusColor(item.status), marginTop: 8 }}
        >
          {getStatusLabel(item.status)}
        </Chip>
      </Card.Content>
      <Card.Actions>
        <IconButton
          icon="play"
          size={20}
          onPress={() => toggleToolStatus(item.id, 'active')}
        />
        <IconButton
          icon="pause"
          size={20}
          onPress={() => toggleToolStatus(item.id, 'paused')}
        />
        <IconButton
          icon="information"
          size={20}
          onPress={() =>
            navigation.navigate('ToolDetails', { toolId: item.id })
          }
        />
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={tools}
        renderItem={renderTool}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('AddTool')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
    elevation: 2,
  },
  target: {
    fontSize: 14,
    color: '#4F46E5',
    marginTop: 4,
  },
  stats: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#4F46E5',
  },
});

export default DashboardScreen;