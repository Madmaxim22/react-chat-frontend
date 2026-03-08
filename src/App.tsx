import './App.css';
import { getUserId } from './utils/storage';

export default function App() {
    const userId = getUserId();
    
    return (
        <div>
            <h1>Chat</h1>
        </div>
    )
}
