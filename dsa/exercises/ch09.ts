import { NotImplementedError } from '../src/core/errors';

/** Chapter 09 exercise: linked lists, an LRU cache, and a circular list. */
export class SinglyLinkedList<T> {
  constructor() {
    throw new NotImplementedError('ch09 SinglyLinkedList');
  }

  get length(): number {
    throw new NotImplementedError('ch09 SinglyLinkedList.length');
  }

  pushFront(_value: T): unknown {
    throw new NotImplementedError('ch09 SinglyLinkedList.pushFront');
  }

  pushBack(_value: T): unknown {
    throw new NotImplementedError('ch09 SinglyLinkedList.pushBack');
  }

  nodeAt(_index: number): { value: T } | null {
    throw new NotImplementedError('ch09 SinglyLinkedList.nodeAt');
  }

  get(_index: number): T | undefined {
    throw new NotImplementedError('ch09 SinglyLinkedList.get');
  }

  insertAt(_index: number, _value: T): boolean {
    throw new NotImplementedError('ch09 SinglyLinkedList.insertAt');
  }

  removeAt(_index: number): T | undefined {
    throw new NotImplementedError('ch09 SinglyLinkedList.removeAt');
  }

  removeFirst(): T | undefined {
    throw new NotImplementedError('ch09 SinglyLinkedList.removeFirst');
  }

  removeLast(): T | undefined {
    throw new NotImplementedError('ch09 SinglyLinkedList.removeLast');
  }

  indexOf(_value: T): number {
    throw new NotImplementedError('ch09 SinglyLinkedList.indexOf');
  }

  remove(_value: T): boolean {
    throw new NotImplementedError('ch09 SinglyLinkedList.remove');
  }

  toArray(): T[] {
    throw new NotImplementedError('ch09 SinglyLinkedList.toArray');
  }

  reverse(): void {
    throw new NotImplementedError('ch09 SinglyLinkedList.reverse');
  }

  clear(): void {
    throw new NotImplementedError('ch09 SinglyLinkedList.clear');
  }
}

export class DoublyLinkedList<T> {
  constructor() {
    throw new NotImplementedError('ch09 DoublyLinkedList');
  }

  get length(): number {
    throw new NotImplementedError('ch09 DoublyLinkedList.length');
  }

  get first(): { value: T } | null {
    throw new NotImplementedError('ch09 DoublyLinkedList.first');
  }

  get last(): { value: T } | null {
    throw new NotImplementedError('ch09 DoublyLinkedList.last');
  }

  pushFront(_value: T): { value: T } {
    throw new NotImplementedError('ch09 DoublyLinkedList.pushFront');
  }

  pushBack(_value: T): { value: T } {
    throw new NotImplementedError('ch09 DoublyLinkedList.pushBack');
  }

  nodeAt(_index: number): { value: T } | null {
    throw new NotImplementedError('ch09 DoublyLinkedList.nodeAt');
  }

  get(_index: number): T | undefined {
    throw new NotImplementedError('ch09 DoublyLinkedList.get');
  }

  find(_value: T): { value: T } | null {
    throw new NotImplementedError('ch09 DoublyLinkedList.find');
  }

  removeNode(_node: { value: T }): T | undefined {
    throw new NotImplementedError('ch09 DoublyLinkedList.removeNode');
  }

  remove(_value: T): boolean {
    throw new NotImplementedError('ch09 DoublyLinkedList.remove');
  }

  moveToFront(_node: { value: T }): void {
    throw new NotImplementedError('ch09 DoublyLinkedList.moveToFront');
  }

  toArray(): T[] {
    throw new NotImplementedError('ch09 DoublyLinkedList.toArray');
  }

  toReversedArray(): T[] {
    throw new NotImplementedError('ch09 DoublyLinkedList.toReversedArray');
  }
}

export class LRUCache<K, V> {
  constructor(_capacity: number, _hash: (key: K) => number) {
    throw new NotImplementedError('ch09 LRUCache');
  }

  get size(): number {
    throw new NotImplementedError('ch09 LRUCache.size');
  }

  get stats(): { hits: number; misses: number; evictions: number } {
    throw new NotImplementedError('ch09 LRUCache.stats');
  }

  get(_key: K): V | undefined {
    throw new NotImplementedError('ch09 LRUCache.get');
  }

  set(_key: K, _value: V): void {
    throw new NotImplementedError('ch09 LRUCache.set');
  }

  has(_key: K): boolean {
    throw new NotImplementedError('ch09 LRUCache.has');
  }

  delete(_key: K): boolean {
    throw new NotImplementedError('ch09 LRUCache.delete');
  }

  keys(): K[] {
    throw new NotImplementedError('ch09 LRUCache.keys');
  }

  entries(): Array<[K, V]> {
    throw new NotImplementedError('ch09 LRUCache.entries');
  }

  clear(): void {
    throw new NotImplementedError('ch09 LRUCache.clear');
  }
}

export function josephusOrder(_n: number, _step: number): number[] {
  throw new NotImplementedError('ch09 josephusOrder');
}

export function josephusSurvivor(_n: number, _step: number): number {
  throw new NotImplementedError('ch09 josephusSurvivor');
}
