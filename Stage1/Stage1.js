const axios = require('axios');
const { configureLogger, Log, getAuthToken } = require('../middleware');

const API_URL = 'http://4.224.186.213/evaluation-service/notifications';

configureLogger({
  email: 'chellurisaivishal.23.csm@anits.edu.in',
  name: 'chelluri sai vishal',
  rollNo: 'a23126552137',
  accessCode: 'MTqxar',
  clientID: 'c02e38bb-9038-4d56-9390-f416a0777019',
  clientSecret: 'GVjjkjrjDVhMEDXJ',
  baseUrl: 'http://4.224.186.213/evaluation-service'
});

class MinHeap {
  constructor(capacity) {
    this.heap = [];
    this.capacity = capacity;
  }
  
  getWeight(type) {
    const t = type.toLowerCase();
    if (t === 'placement') return 3;
    if (t === 'result') return 2;
    if (t === 'event') return 1;
    return 0;
  }

  compare(a, b) {
    const wA = this.getWeight(a.Type);
    const wB = this.getWeight(b.Type);
    if (wA !== wB) return wA - wB;
    return new Date(a.Timestamp).getTime() - new Date(b.Timestamp).getTime();
  }

  push(item) {
    if (this.heap.length < this.capacity) {
      this.heap.push(item);
      this.bubbleUp(this.heap.length - 1);
    } else {
      if (this.compare(item, this.heap[0]) > 0) {
        this.heap[0] = item;
        this.sinkDown(0);
      }
    }
  }

  bubbleUp(index) {
    while (index > 0) {
      let parent = Math.floor((index - 1) / 2);
      if (this.compare(this.heap[index], this.heap[parent]) >= 0) break;
      [this.heap[index], this.heap[parent]] = [this.heap[parent], this.heap[index]];
      index = parent;
    }
  }

  sinkDown(index) {
    const length = this.heap.length;
    while (true) {
      let left = 2 * index + 1;
      let right = 2 * index + 2;
      let smallest = index;

      if (left < length && this.compare(this.heap[left], this.heap[smallest]) < 0) smallest = left;
      if (right < length && this.compare(this.heap[right], this.heap[smallest]) < 0) smallest = right;
      
      if (smallest === index) break;
      [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
      index = smallest;
    }
  }

  getSorted() {
    return [...this.heap].sort((a, b) => this.compare(b, a));
  }
}

const run = async () => {
  try {
    Log('backend', 'info', 'service', 'fetching notifications for stage 1');
    const token = await getAuthToken();
    const res = await axios.get(API_URL, {
      headers: { Authorization: `Bearer ${token}` }
    });

    let data = res.data.notifications || res.data;
    
    // Process stream using fixed size Min-Heap
    const heap = new MinHeap(10);
    data.forEach(item => heap.push(item));
    
    const top10 = heap.getSorted();
    Log('backend', 'info', 'service', `processed ${data.length} items through Min-Heap`);

    console.log(`\n--- TOP 10 PRIORITY NOTIFICATIONS ---\n`);
    top10.forEach((item, i) => {
      console.log(`${i + 1}. [${item.Type}] (Weight: ${heap.getWeight(item.Type)})`);
      console.log(`   Message: ${item.Message}`);
      console.log(`   ID: ${item.ID}`);
      console.log(`   Timestamp: ${item.Timestamp}\n`);
    });

  } catch (err) {
    Log('backend', 'error', 'service', err.message);
    console.error(err.message);
  }
};

run();
