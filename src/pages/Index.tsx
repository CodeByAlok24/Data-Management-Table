import { Provider } from 'react-redux';
import { store } from '@/store/store';
import { DataTableManager } from '@/components/DataTableManager';

const Index = () => {
  return (
    <Provider store={store}>
      <DataTableManager />
    </Provider>
  );
};

export default Index;
