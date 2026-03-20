import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  IconButton,
  Button,
  Paper,
  Avatar,
  CircularProgress,
  Chip,
} from '@mui/material';
import {
  Mic as MicIcon,
  MicOff as MicOffIcon,
  VolumeUp as VolumeUpIcon,
  VolumeOff as VolumeOffIcon,
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  SupportAgent as AgentIcon,
} from '@mui/icons-material';
import { io } from 'socket.io-client';
import useVoiceChat from '../hooks/useVoiceChat';
import '../styles/ChatService.css';

function ChatService({ email }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [agentConnected, setAgentConnected] = useState(false);
  const [waitingForAgent, setWaitingForAgent] = useState(false);
  const [botReply, setBotReply] = useState('');
  const [socket, setSocket] = useState(null);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const { listening: isListening, toggleMic: toggleMicrophone } = useVoiceChat(
    (text) => handleSendMessageWithVoice(text),
    botReply
  );

  const speakText = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const toggleSpeak = (text) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      speakText(text);
    }
  };

  const getLocalResponse = (message) => {
    const msg = message.toLowerCase();
    if (msg.includes('hello')) return "Hello! How can I help you?";
    if (msg.includes('balance')) return "Your balance is $15,750.50";
    return "How can I assist you?";
  };

  const requestAgent = async () => {
    setWaitingForAgent(true);
    try {
      const response = await fetch('http://localhost:5002/escalate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, userId: email })
      });

      const data = await response.json();

      if (data.success && data.queued) {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          sender: 'bot',
          text: `Queue position: ${data.queuePosition}`,
          timestamp: new Date()
        }]);
      }

    } catch (err) {
      console.error(err);
    }
    setWaitingForAgent(false);
  };

  useEffect(() => {
    const startConversation = async () => {
      try {
        const res = await fetch('http://localhost:5002/conversations/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: email })
        });

        const data = await res.json();

        setConversationId(data.conversationId);
        setMessages([{
          id: 1,
          sender: 'bot',
          text: data.response || "Hello!",
          timestamp: new Date()
        }]);

      } catch {
        setConversationId('local');
      }
    };

    startConversation();

    const s = io('http://localhost:5002');
    setSocket(s);

    return () => s.disconnect();
  }, [email]);

  useEffect(() => {
    if (!socket || !conversationId) return;

    socket.emit('join_conversation', conversationId);

    socket.on('new_message', (msg) => {
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        sender: msg.role,
        text: msg.content,
        timestamp: new Date()
      }]);
    });

    socket.on('agent_joined', (data) => {
      setAgentConnected(true);
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        sender: 'system',
        text: `Connected with ${data.agentName}`,
        timestamp: new Date()
      }]);
    });

  }, [socket, conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessageWithText = async (text) => {
    if (!text.trim()) return;

    setMessages(prev => [...prev, {
      id: prev.length + 1,
      sender: 'user',
      text,
      timestamp: new Date()
    }]);

    setInput('');

    try {
      const res = await fetch('http://localhost:5002/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, message: text, userId: email })
      });

      const data = await res.json();

      if (data.response) {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          sender: 'bot',
          text: data.response,
          timestamp: new Date()
        }]);
      }

    } catch {
      const reply = getLocalResponse(text);
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        sender: 'bot',
        text: reply,
        timestamp: new Date()
      }]);
    }
  };

  const handleSendMessageWithVoice = async (text) => {
    await handleSendMessageWithText(text);
  };

  return (
    <Card sx={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
      <CardContent>
        <Typography variant="h6">AI Support</Typography>

        {!agentConnected && !waitingForAgent && (
          <Button onClick={requestAgent}>Connect to Agent</Button>
        )}
      </CardContent>

      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {messages.map(msg => (
          <Typography key={msg.id}>
            <b>{msg.sender}:</b> {msg.text}
          </Typography>
        ))}
        <div ref={messagesEndRef} />
      </Box>

      <Box sx={{ display: 'flex', p: 1 }}>
        <IconButton onClick={toggleMicrophone}>
          {isListening ? <MicIcon /> : <MicOffIcon />}
        </IconButton>

        <TextField
          fullWidth
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <IconButton onClick={() => handleSendMessageWithText(input)}>
          <SendIcon />
        </IconButton>
      </Box>
    </Card>
  );
}

export default ChatService;