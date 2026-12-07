import{c as Rn,g as Vn,L as cn,F as _n}from"./index-CIBM2Qcn.js";const Qn=`/*
 * A* search on a weighted grid.
 *
 * Like Dijkstra, but ranks cells by f = g + h, where g is the cost so far and
 * h is the Manhattan distance to the goal. The heuristic never overestimates,
 * so A* still finds the cheapest path while exploring far fewer cells.
 *
 *   time O((V + E) log V) worst case, usually much less
 *
 * Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
 * Build & run: gcc -std=c11 -O2 a_star.c -o a_star && ./a_star
 */
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define ROWS 5
#define COLS 9
static const char *GRID[ROWS] = {
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
};
static const int DIRS[4][2] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}}; /* up, right, down, left */

static void find(char ch, int *r, int *c) {
    for (int i = 0; i < ROWS; i++)
        for (int j = 0; j < COLS; j++)
            if (GRID[i][j] == ch) {
                *r = i;
                *c = j;
                return;
            }
}

static int open_cell(int r, int c) { return r >= 0 && r < ROWS && c >= 0 && c < COLS && GRID[r][c] != '#'; }

/* Mark the path by following prev[] (encoded as r*COLS+c, -1 = none) back from the goal. */
static int mark_path(int prev[ROWS][COLS], int gr, int gc, int on[ROWS][COLS]) {
    int steps = -1;
    for (int r = gr, c = gc; r != -1;) {
        on[r][c] = 1;
        steps++;
        int p = prev[r][c];
        if (p == -1) break;
        r = p / COLS;
        c = p % COLS;
    }
    return steps;
}

static void draw(int on[ROWS][COLS], const char *marks) {
    for (int r = 0; r < ROWS; r++) {
        for (int c = 0; c < COLS; c++) {
            char ch = GRID[r][c];
            putchar(on[r][c] && strchr(marks, ch) ? '*' : ch);
        }
        putchar('\\n');
    }
}

/* Minimal binary min-heap of int tuples, compared lexicographically. */
#define KEYS 4
typedef struct {
    int k[KEYS];
} Entry;
static Entry heap[ROWS * COLS * 4];
static int heap_size = 0;

static int entry_less(const Entry *a, const Entry *b) {
    for (int i = 0; i < KEYS; i++)
        if (a->k[i] != b->k[i]) return a->k[i] < b->k[i];
    return 0;
}

static void heap_push(Entry e) {
    int i = heap_size++;
    heap[i] = e;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (!entry_less(&heap[i], &heap[p])) break;
        Entry t = heap[i];
        heap[i] = heap[p];
        heap[p] = t;
        i = p;
    }
}

static Entry heap_pop(void) {
    Entry top = heap[0];
    heap[0] = heap[--heap_size];
    for (int i = 0;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < heap_size && entry_less(&heap[l], &heap[m])) m = l;
        if (r < heap_size && entry_less(&heap[r], &heap[m])) m = r;
        if (m == i) break;
        Entry t = heap[i];
        heap[i] = heap[m];
        heap[m] = t;
        i = m;
    }
    return top;
}

static int cost(char ch) { return ch == '~' ? 5 : 1; }

/* Returns the cheapest cost to the goal (-1 if unreachable) and fills prev[][]. */
static int a_star(int sr, int sc, int gr, int gc, int prev[ROWS][COLS]) {
    int g[ROWS][COLS], closed[ROWS][COLS] = {{0}};
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c < COLS; c++) g[r][c] = INT_MAX;
    memset(prev, -1, sizeof(int) * ROWS * COLS);
    g[sr][sc] = 0;
    heap_push((Entry){{abs(sr - gr) + abs(sc - gc), 0, sr, sc}}); /* (f, g, row, col) */
    while (heap_size > 0) {
        Entry e = heap_pop();
        int cg = e.k[1], r = e.k[2], c = e.k[3];
        if (closed[r][c]) continue;
        closed[r][c] = 1;
        if (r == gr && c == gc) return cg;
        for (int i = 0; i < 4; i++) {
            int nr = r + DIRS[i][0], nc = c + DIRS[i][1];
            if (!open_cell(nr, nc)) continue;
            int ng = cg + cost(GRID[nr][nc]);
            if (ng < g[nr][nc]) {
                g[nr][nc] = ng;
                prev[nr][nc] = r * COLS + c;
                heap_push((Entry){{ng + abs(nr - gr) + abs(nc - gc), ng, nr, nc}});
            }
        }
    }
    return -1;
}

int main(void) {
    int sr = 0, sc = 0, gr = 0, gc = 0, prev[ROWS][COLS], on[ROWS][COLS] = {{0}};
    find('S', &sr, &sc);
    find('E', &gr, &gc);
    int total = a_star(sr, sc, gr, gc, prev);
    if (total >= 0) mark_path(prev, gr, gc, on);
    printf("cost: %d\\n", total);
    draw(on, ".~");
    return 0;
}
`,Un=`/*
 * Breadth-first search on a grid.
 *
 * Explores outward in rings from the start using a FIFO queue, so the first
 * time it reaches the goal it has found a path with the fewest steps.
 * Ignores weights.
 *
 *   time O(V + E), space O(V)
 *
 * Grid legend: S start, E end, # wall, ~ heavy cell (BFS treats it as normal).
 * Build & run: gcc -std=c11 -O2 bfs.c -o bfs && ./bfs
 */
#include <stdio.h>
#include <string.h>

#define ROWS 5
#define COLS 9
static const char *GRID[ROWS] = {
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
};
static const int DIRS[4][2] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}}; /* up, right, down, left */

static void find(char ch, int *r, int *c) {
    for (int i = 0; i < ROWS; i++)
        for (int j = 0; j < COLS; j++)
            if (GRID[i][j] == ch) {
                *r = i;
                *c = j;
                return;
            }
}

static int open_cell(int r, int c) { return r >= 0 && r < ROWS && c >= 0 && c < COLS && GRID[r][c] != '#'; }

/* Mark the path by following prev[] (encoded as r*COLS+c, -1 = none) back from the goal. */
static int mark_path(int prev[ROWS][COLS], int gr, int gc, int on[ROWS][COLS]) {
    int steps = -1;
    for (int r = gr, c = gc; r != -1;) {
        on[r][c] = 1;
        steps++;
        int p = prev[r][c];
        if (p == -1) break;
        r = p / COLS;
        c = p % COLS;
    }
    return steps;
}

static void draw(int on[ROWS][COLS], const char *marks) {
    for (int r = 0; r < ROWS; r++) {
        for (int c = 0; c < COLS; c++) {
            char ch = GRID[r][c];
            putchar(on[r][c] && strchr(marks, ch) ? '*' : ch);
        }
        putchar('\\n');
    }
}

/* Fills prev[][] and returns 1 if the goal was reached. */
static int bfs(int sr, int sc, int gr, int gc, int prev[ROWS][COLS]) {
    int seen[ROWS][COLS] = {{0}};
    int queue[ROWS * COLS], head = 0, tail = 0;
    memset(prev, -1, sizeof(int) * ROWS * COLS);
    queue[tail++] = sr * COLS + sc;
    seen[sr][sc] = 1;
    while (head < tail) {
        int cur = queue[head++], r = cur / COLS, c = cur % COLS;
        if (r == gr && c == gc) return 1;
        for (int d = 0; d < 4; d++) {
            int nr = r + DIRS[d][0], nc = c + DIRS[d][1];
            if (!open_cell(nr, nc) || seen[nr][nc]) continue;
            seen[nr][nc] = 1;
            prev[nr][nc] = cur;
            queue[tail++] = nr * COLS + nc;
        }
    }
    return 0;
}

int main(void) {
    int sr = 0, sc = 0, gr = 0, gc = 0, prev[ROWS][COLS], on[ROWS][COLS] = {{0}};
    find('S', &sr, &sc);
    find('E', &gr, &gc);
    int steps = bfs(sr, sc, gr, gc, prev) ? mark_path(prev, gr, gc, on) : -1;
    printf("steps: %d\\n", steps);
    draw(on, ".");
    return 0;
}
`,Jn=`/*
 * Binary min-heap stored in an array.
 *
 * A complete binary tree where every parent is <= its children, so the
 * smallest value is always at index 0. Children of i are 2i+1 and 2i+2;
 * the parent is (i-1)/2.
 *
 *   peek            O(1)
 *   push / pop      O(log n)
 *   heapify (build) O(n)
 *
 * Build & run: gcc -std=c11 -O2 binary_heap.c -o binary_heap && ./binary_heap
 */
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    int *data;
    size_t size;
    size_t capacity;
} MinHeap;

static void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

static void sift_up(MinHeap *h, size_t i) {
    while (i > 0) {
        size_t parent = (i - 1) / 2;
        if (h->data[i] >= h->data[parent]) break;
        swap(&h->data[i], &h->data[parent]);
        i = parent;
    }
}

static void sift_down(MinHeap *h, size_t i) {
    for (;;) {
        size_t left = 2 * i + 1, right = left + 1, smallest = i;
        if (left < h->size && h->data[left] < h->data[smallest]) smallest = left;
        if (right < h->size && h->data[right] < h->data[smallest]) smallest = right;
        if (smallest == i) return;
        swap(&h->data[i], &h->data[smallest]);
        i = smallest;
    }
}

void heap_init(MinHeap *h) {
    h->capacity = 8;
    h->size = 0;
    h->data = malloc(h->capacity * sizeof *h->data);
    if (!h->data) abort();
}

/* Floyd's bottom-up build: copy the values, then sift down every internal node. */
void heap_build(MinHeap *h, const int *values, size_t n) {
    h->capacity = n > 8 ? n : 8;
    h->size = n;
    h->data = malloc(h->capacity * sizeof *h->data);
    if (!h->data) abort();
    memcpy(h->data, values, n * sizeof *values);
    for (size_t i = n / 2; i-- > 0;) sift_down(h, i);
}

void heap_free(MinHeap *h) {
    free(h->data);
    h->data = NULL;
}

int heap_peek(const MinHeap *h) {
    assert(h->size > 0);
    return h->data[0];
}

void heap_push(MinHeap *h, int value) {
    if (h->size == h->capacity) {
        h->capacity *= 2;
        int *grown = realloc(h->data, h->capacity * sizeof *h->data);
        if (!grown) abort();
        h->data = grown;
    }
    h->data[h->size++] = value;
    sift_up(h, h->size - 1);
}

int heap_pop(MinHeap *h) {
    assert(h->size > 0);
    int top = h->data[0];
    h->data[0] = h->data[--h->size]; /* move last element to the root... */
    if (h->size > 0) sift_down(h, 0); /* ...and let it sink */
    return top;
}

int main(void) {
    MinHeap h;
    heap_init(&h);
    int values[] = {5, 3, 8, 1, 9, 2};
    for (size_t i = 0; i < 6; i++) heap_push(&h, values[i]);
    printf("peek: %d\\n", heap_peek(&h));
    printf("extracted:");
    while (h.size > 0) printf(" %d", heap_pop(&h));
    printf("\\n");
    heap_free(&h);

    int raw[] = {9, 4, 7, 1, 8, 2};
    MinHeap built;
    heap_build(&built, raw, 6);
    printf("heapify:");
    for (size_t i = 0; i < built.size; i++) printf(" %d", built.data[i]);
    printf("\\n");
    heap_free(&built);
    return 0;
}
`,Zn=`/*
 * Bubble sort.
 *
 * Repeatedly walks the array swapping adjacent out-of-order pairs. After each
 * pass the largest remaining value has "bubbled" to the end. Stops early if a
 * pass makes no swaps.
 *
 *   best O(n) (already sorted), average/worst O(n^2), space O(1), stable
 *
 * Build & run: gcc -std=c11 -O2 bubble_sort.c -o bubble_sort && ./bubble_sort
 */
#include <stdbool.h>
#include <stdio.h>

void bubble_sort(int *a, size_t n) {
    for (size_t i = 0; i + 1 < n; i++) {
        bool swapped = false;
        for (size_t j = 0; j + 1 < n - i; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}

static void print_array(const char *label, const int *a, size_t n) {
    printf("%s", label);
    for (size_t i = 0; i < n; i++) printf(" %d", a[i]);
    printf("\\n");
}

int main(void) {
    int data[] = {38, 27, 43, 3, 9, 82, 10, 3};
    size_t n = sizeof data / sizeof data[0];
    print_array("input: ", data, n);
    bubble_sort(data, n);
    print_array("sorted:", data, n);
    return 0;
}
`,Yn=`/*
 * Circular array (ring buffer) used as a double-ended queue.
 *
 * A fixed block of memory whose end wraps around to its start. \`head\` marks
 * the front and every position is computed modulo the capacity, so adding or
 * removing at either end never shifts elements. Grows x2 when full.
 *
 *   push/pop front   O(1)
 *   push/pop back    O(1)
 *   get(i)           O(1)   physical index = (head + i) % capacity
 *
 * Build & run: gcc -std=c11 -O2 circular_array.c -o circular_array && ./circular_array
 */
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *data;
    size_t capacity;
    size_t head;
    size_t size;
} CircularArray;

void ring_init(CircularArray *r, size_t capacity) {
    r->data = malloc(capacity * sizeof *r->data);
    if (!r->data) abort();
    r->capacity = capacity;
    r->head = r->size = 0;
}

void ring_free(CircularArray *r) {
    free(r->data);
    r->data = NULL;
}

static void ring_grow(CircularArray *r) {
    size_t new_capacity = r->capacity * 2;
    int *next = malloc(new_capacity * sizeof *next);
    if (!next) abort();
    for (size_t i = 0; i < r->size; i++) next[i] = r->data[(r->head + i) % r->capacity]; /* unroll */
    free(r->data);
    r->data = next;
    r->capacity = new_capacity;
    r->head = 0;
}

void ring_push_back(CircularArray *r, int value) {
    if (r->size == r->capacity) ring_grow(r);
    r->data[(r->head + r->size) % r->capacity] = value;
    r->size++;
}

void ring_push_front(CircularArray *r, int value) {
    if (r->size == r->capacity) ring_grow(r);
    r->head = (r->head + r->capacity - 1) % r->capacity;
    r->data[r->head] = value;
    r->size++;
}

int ring_pop_front(CircularArray *r) {
    assert(r->size > 0);
    int value = r->data[r->head];
    r->head = (r->head + 1) % r->capacity;
    r->size--;
    return value;
}

int ring_pop_back(CircularArray *r) {
    assert(r->size > 0);
    r->size--;
    return r->data[(r->head + r->size) % r->capacity];
}

int ring_get(const CircularArray *r, size_t i) {
    assert(i < r->size);
    return r->data[(r->head + i) % r->capacity];
}

int main(void) {
    CircularArray ring;
    ring_init(&ring, 4);
    for (int v = 1; v <= 3; v++) ring_push_back(&ring, v);
    ring_push_front(&ring, 0);
    ring_push_back(&ring, 4); /* full -> grows to 8 */
    printf("contents:");
    for (size_t i = 0; i < ring.size; i++) printf(" %d", ring_get(&ring, i));
    printf("\\ncapacity: %zu\\n", ring.capacity);
    printf("pop_front: %d\\n", ring_pop_front(&ring));
    printf("pop_back: %d\\n", ring_pop_back(&ring));
    printf("get(1): %d\\n", ring_get(&ring, 1));
    printf("size: %zu\\n", ring.size);
    ring_free(&ring);
    return 0;
}
`,Xn=`/*
 * Circular singly linked list, tracked by a single tail pointer.
 *
 * The last node points back to the first instead of to NULL, so head is just
 * tail->next and both ends are reachable in O(1).
 *
 *   insert_front / insert_back   O(1)
 *   delete_front                 O(1)
 *   delete_back                  O(n)  (must find the node before tail)
 *   rotate                       O(1)
 *
 * Includes the Josephus problem: n people in a circle, every k-th eliminated.
 *
 * Build & run: gcc -std=c11 -O2 circular_linked_list.c -o circular_linked_list && ./circular_linked_list
 */
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

typedef struct {
    Node *tail;
    size_t size;
} CircularList;

void clist_init(CircularList *c) {
    c->tail = NULL;
    c->size = 0;
}

void clist_insert_front(CircularList *c, int value) {
    Node *n = malloc(sizeof *n);
    if (!n) abort();
    n->value = value;
    if (!c->tail) {
        n->next = n;
        c->tail = n;
    } else {
        n->next = c->tail->next;
        c->tail->next = n;
    }
    c->size++;
}

void clist_insert_back(CircularList *c, int value) {
    clist_insert_front(c, value);
    c->tail = c->tail->next; /* the new front becomes the tail */
}

int clist_delete_front(CircularList *c) {
    assert(c->tail);
    Node *head = c->tail->next;
    if (head == c->tail) c->tail = NULL;
    else c->tail->next = head->next;
    int value = head->value;
    free(head);
    c->size--;
    return value;
}

int clist_delete_back(CircularList *c) {
    assert(c->tail);
    Node *old = c->tail;
    if (old->next == old) {
        c->tail = NULL;
    } else {
        Node *prev = old->next;
        while (prev->next != old) prev = prev->next; /* walk around to the node before tail */
        prev->next = old->next;
        c->tail = prev;
    }
    int value = old->value;
    free(old);
    c->size--;
    return value;
}

/* Move the head to the back. */
void clist_rotate(CircularList *c) {
    if (c->tail) c->tail = c->tail->next;
}

void clist_free(CircularList *c) {
    while (c->tail) clist_delete_front(c);
}

static void print_clist(const char *label, const CircularList *c) {
    printf("%s:", label);
    if (c->tail) {
        Node *n = c->tail->next;
        do { /* stop when we come back around to head */
            printf(" %d", n->value);
            n = n->next;
        } while (n != c->tail->next);
    }
    printf("\\n");
}

/* Writes the elimination order for people 1..n (every k-th out) into \`order\`
 * (room for n-1 ints) and returns the survivor. */
int josephus(int n, int k, int *order) {
    CircularList circle;
    clist_init(&circle);
    for (int i = 1; i <= n; i++) clist_insert_back(&circle, i);
    Node *prev = circle.tail;
    int out = 0;
    while (circle.size > 1) {
        for (int s = 0; s < k - 1; s++) prev = prev->next;
        Node *victim = prev->next;
        prev->next = victim->next; /* unlink */
        if (victim == circle.tail) circle.tail = prev;
        circle.size--;
        order[out++] = victim->value;
        free(victim);
    }
    int survivor = circle.tail->value;
    clist_free(&circle);
    return survivor;
}

int main(void) {
    CircularList c;
    clist_init(&c);
    for (int v = 1; v <= 5; v++) clist_insert_back(&c, v);
    clist_insert_front(&c, 0);
    print_clist("list", &c);
    clist_rotate(&c);
    print_clist("rotated", &c);
    printf("delete_front: %d\\n", clist_delete_front(&c));
    printf("delete_back: %d\\n", clist_delete_back(&c));
    print_clist("list", &c);
    clist_free(&c);

    int order[6];
    int survivor = josephus(7, 3, order);
    printf("josephus(7,3) order:");
    for (int i = 0; i < 6; i++) printf(" %d", order[i]);
    printf(" survivor: %d\\n", survivor);
    return 0;
}
`,nt=`/*
 * Depth-first search on a grid (iterative, with an explicit stack).
 *
 * Dives as deep as possible along one branch before backtracking. It finds
 * *a* path, but usually not the shortest one.
 *
 *   time O(V + E), space O(V)
 *
 * Grid legend: S start, E end, # wall.
 * Build & run: gcc -std=c11 -O2 dfs.c -o dfs && ./dfs
 */
#include <stdio.h>
#include <string.h>

#define ROWS 5
#define COLS 9
static const char *GRID[ROWS] = {
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
};
static const int DIRS[4][2] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}}; /* up, right, down, left */

static void find(char ch, int *r, int *c) {
    for (int i = 0; i < ROWS; i++)
        for (int j = 0; j < COLS; j++)
            if (GRID[i][j] == ch) {
                *r = i;
                *c = j;
                return;
            }
}

static int open_cell(int r, int c) { return r >= 0 && r < ROWS && c >= 0 && c < COLS && GRID[r][c] != '#'; }

/* Mark the path by following prev[] (encoded as r*COLS+c, -1 = none) back from the goal. */
static int mark_path(int prev[ROWS][COLS], int gr, int gc, int on[ROWS][COLS]) {
    int steps = -1;
    for (int r = gr, c = gc; r != -1;) {
        on[r][c] = 1;
        steps++;
        int p = prev[r][c];
        if (p == -1) break;
        r = p / COLS;
        c = p % COLS;
    }
    return steps;
}

static void draw(int on[ROWS][COLS], const char *marks) {
    for (int r = 0; r < ROWS; r++) {
        for (int c = 0; c < COLS; c++) {
            char ch = GRID[r][c];
            putchar(on[r][c] && strchr(marks, ch) ? '*' : ch);
        }
        putchar('\\n');
    }
}

/* Fills prev[][] and returns 1 if the goal was reached. */
static int dfs(int sr, int sc, int gr, int gc, int prev[ROWS][COLS]) {
    int seen[ROWS][COLS] = {{0}};
    int stack[ROWS * COLS * 4], top = 0;
    memset(prev, -1, sizeof(int) * ROWS * COLS);
    stack[top++] = sr * COLS + sc;
    while (top > 0) {
        int cur = stack[--top], r = cur / COLS, c = cur % COLS;
        if (seen[r][c]) continue;
        seen[r][c] = 1;
        if (r == gr && c == gc) return 1;
        for (int d = 3; d >= 0; d--) { /* push in reverse so "up" is explored first */
            int nr = r + DIRS[d][0], nc = c + DIRS[d][1];
            if (!open_cell(nr, nc) || seen[nr][nc]) continue;
            prev[nr][nc] = cur;
            stack[top++] = nr * COLS + nc;
        }
    }
    return 0;
}

int main(void) {
    int sr = 0, sc = 0, gr = 0, gc = 0, prev[ROWS][COLS], on[ROWS][COLS] = {{0}};
    find('S', &sr, &sc);
    find('E', &gr, &gc);
    int found = dfs(sr, sc, gr, gc, prev);
    int steps = found ? mark_path(prev, gr, gc, on) : -1;
    printf("found: %s steps: %d\\n", found ? "true" : "false", steps);
    draw(on, ".");
    return 0;
}
`,tt=`/*
 * Dijkstra's shortest path on a weighted grid.
 *
 * Always expands the unvisited cell with the lowest total cost so far
 * (min-heap). Finds the cheapest path when all weights are non-negative.
 *
 *   time O((V + E) log V), space O(V)
 *
 * Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
 * Build & run: gcc -std=c11 -O2 dijkstra.c -o dijkstra && ./dijkstra
 */
#include <limits.h>
#include <stdio.h>
#include <string.h>

#define ROWS 5
#define COLS 9
static const char *GRID[ROWS] = {
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
};
static const int DIRS[4][2] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}}; /* up, right, down, left */

static void find(char ch, int *r, int *c) {
    for (int i = 0; i < ROWS; i++)
        for (int j = 0; j < COLS; j++)
            if (GRID[i][j] == ch) {
                *r = i;
                *c = j;
                return;
            }
}

static int open_cell(int r, int c) { return r >= 0 && r < ROWS && c >= 0 && c < COLS && GRID[r][c] != '#'; }

/* Mark the path by following prev[] (encoded as r*COLS+c, -1 = none) back from the goal. */
static int mark_path(int prev[ROWS][COLS], int gr, int gc, int on[ROWS][COLS]) {
    int steps = -1;
    for (int r = gr, c = gc; r != -1;) {
        on[r][c] = 1;
        steps++;
        int p = prev[r][c];
        if (p == -1) break;
        r = p / COLS;
        c = p % COLS;
    }
    return steps;
}

static void draw(int on[ROWS][COLS], const char *marks) {
    for (int r = 0; r < ROWS; r++) {
        for (int c = 0; c < COLS; c++) {
            char ch = GRID[r][c];
            putchar(on[r][c] && strchr(marks, ch) ? '*' : ch);
        }
        putchar('\\n');
    }
}

/* Minimal binary min-heap of int tuples, compared lexicographically. */
#define KEYS 4
typedef struct {
    int k[KEYS];
} Entry;
static Entry heap[ROWS * COLS * 4];
static int heap_size = 0;

static int entry_less(const Entry *a, const Entry *b) {
    for (int i = 0; i < KEYS; i++)
        if (a->k[i] != b->k[i]) return a->k[i] < b->k[i];
    return 0;
}

static void heap_push(Entry e) {
    int i = heap_size++;
    heap[i] = e;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (!entry_less(&heap[i], &heap[p])) break;
        Entry t = heap[i];
        heap[i] = heap[p];
        heap[p] = t;
        i = p;
    }
}

static Entry heap_pop(void) {
    Entry top = heap[0];
    heap[0] = heap[--heap_size];
    for (int i = 0;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < heap_size && entry_less(&heap[l], &heap[m])) m = l;
        if (r < heap_size && entry_less(&heap[r], &heap[m])) m = r;
        if (m == i) break;
        Entry t = heap[i];
        heap[i] = heap[m];
        heap[m] = t;
        i = m;
    }
    return top;
}

static int cost(char ch) { return ch == '~' ? 5 : 1; }

/* Returns the cheapest cost to the goal (-1 if unreachable) and fills prev[][]. */
static int dijkstra(int sr, int sc, int gr, int gc, int prev[ROWS][COLS]) {
    int dist[ROWS][COLS], done[ROWS][COLS] = {{0}};
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c < COLS; c++) dist[r][c] = INT_MAX;
    memset(prev, -1, sizeof(int) * ROWS * COLS);
    dist[sr][sc] = 0;
    heap_push((Entry){{0, sr, sc, 0}}); /* (dist, row, col) */
    while (heap_size > 0) {
        Entry e = heap_pop();
        int d = e.k[0], r = e.k[1], c = e.k[2];
        if (done[r][c]) continue; /* stale queue entry */
        done[r][c] = 1;
        if (r == gr && c == gc) return d;
        for (int i = 0; i < 4; i++) {
            int nr = r + DIRS[i][0], nc = c + DIRS[i][1];
            if (!open_cell(nr, nc)) continue;
            int nd = d + cost(GRID[nr][nc]);
            if (nd < dist[nr][nc]) {
                dist[nr][nc] = nd;
                prev[nr][nc] = r * COLS + c;
                heap_push((Entry){{nd, nr, nc, 0}});
            }
        }
    }
    return -1;
}

int main(void) {
    int sr = 0, sc = 0, gr = 0, gc = 0, prev[ROWS][COLS], on[ROWS][COLS] = {{0}};
    find('S', &sr, &sc);
    find('E', &gr, &gc);
    int total = dijkstra(sr, sc, gr, gc, prev);
    if (total >= 0) mark_path(prev, gr, gc, on);
    printf("cost: %d\\n", total);
    draw(on, ".~");
    return 0;
}
`,et=`/*
 * Dynamic array (like C++'s vector, Java's ArrayList, Python's list).
 *
 * Elements live in one contiguous block with spare capacity. When it fills up
 * we allocate a block twice as big and copy everything over, so append is
 * O(1) amortized. When it drops to 1/4 full we halve the capacity.
 *
 *   get / set        O(1)
 *   append / pop     O(1) amortized
 *   insert / remove  O(n)   (elements after i must shift)
 *
 * Build & run: gcc -std=c11 -O2 dynamic_array.c -o dynamic_array && ./dynamic_array
 */
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *data;
    size_t size;
    size_t capacity;
} DynamicArray;

void da_init(DynamicArray *a, size_t capacity) {
    a->data = malloc(capacity * sizeof *a->data);
    if (!a->data) abort();
    a->size = 0;
    a->capacity = capacity;
}

void da_free(DynamicArray *a) {
    free(a->data);
    a->data = NULL;
    a->size = a->capacity = 0;
}

static void da_resize(DynamicArray *a, size_t new_capacity) {
    int *next = malloc(new_capacity * sizeof *next);
    if (!next) abort();
    for (size_t i = 0; i < a->size; i++) next[i] = a->data[i]; /* O(n) copy */
    free(a->data);
    a->data = next;
    a->capacity = new_capacity;
}

static void da_maybe_shrink(DynamicArray *a) {
    if (a->size > 0 && a->size <= a->capacity / 4 && a->capacity > 4) da_resize(a, a->capacity / 2);
}

int da_get(const DynamicArray *a, size_t i) {
    assert(i < a->size);
    return a->data[i];
}

void da_set(DynamicArray *a, size_t i, int value) {
    assert(i < a->size);
    a->data[i] = value;
}

void da_append(DynamicArray *a, int value) {
    if (a->size == a->capacity) da_resize(a, a->capacity * 2);
    a->data[a->size++] = value;
}

void da_insert(DynamicArray *a, size_t i, int value) {
    assert(i <= a->size);
    if (a->size == a->capacity) da_resize(a, a->capacity * 2);
    for (size_t k = a->size; k > i; k--) a->data[k] = a->data[k - 1]; /* shift right */
    a->data[i] = value;
    a->size++;
}

int da_remove(DynamicArray *a, size_t i) {
    assert(i < a->size);
    int value = a->data[i];
    for (size_t k = i; k + 1 < a->size; k++) a->data[k] = a->data[k + 1]; /* shift left */
    a->size--;
    da_maybe_shrink(a);
    return value;
}

int da_pop(DynamicArray *a) {
    assert(a->size > 0);
    int value = a->data[--a->size];
    da_maybe_shrink(a);
    return value;
}

int main(void) {
    DynamicArray arr;
    da_init(&arr, 4);
    for (int i = 0; i < 9; i++) da_append(&arr, i * i);
    printf("size: %zu capacity: %zu\\n", arr.size, arr.capacity);
    printf("get(3): %d\\n", da_get(&arr, 3));
    da_insert(&arr, 0, 100);
    printf("remove(4): %d\\n", da_remove(&arr, 4));
    printf("contents:");
    for (size_t i = 0; i < arr.size; i++) printf(" %d", arr.data[i]);
    printf("\\n");
    while (arr.size > 2) da_pop(&arr);
    printf("size: %zu capacity: %zu\\n", arr.size, arr.capacity);
    da_free(&arr);
    return 0;
}
`,rt=`/*
 * Heap sort.
 *
 * Phase 1 rearranges the array into a max-heap in place (largest at index 0).
 * Phase 2 repeatedly swaps the root to the end, shrinks the heap by one, and
 * sifts the new root down.
 *
 *   O(n log n) in every case, space O(1), not stable
 *
 * Build & run: gcc -std=c11 -O2 heap_sort.c -o heap_sort && ./heap_sort
 */
#include <stdio.h>

static void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

static void sift_down(int *a, size_t i, size_t size) {
    for (;;) {
        size_t left = 2 * i + 1, right = left + 1, largest = i;
        if (left < size && a[left] > a[largest]) largest = left;
        if (right < size && a[right] > a[largest]) largest = right;
        if (largest == i) return;
        swap(&a[i], &a[largest]);
        i = largest;
    }
}

void heap_sort(int *a, size_t n) {
    for (size_t i = n / 2; i-- > 0;) sift_down(a, i, n); /* build max-heap */
    for (size_t end = n; end-- > 1;) {
        swap(&a[0], &a[end]); /* move max to its final place */
        sift_down(a, 0, end);
    }
}

static void print_array(const char *label, const int *a, size_t n) {
    printf("%s", label);
    for (size_t i = 0; i < n; i++) printf(" %d", a[i]);
    printf("\\n");
}

int main(void) {
    int data[] = {38, 27, 43, 3, 9, 82, 10, 3};
    size_t n = sizeof data / sizeof data[0];
    print_array("input: ", data, n);
    heap_sort(data, n);
    print_array("sorted:", data, n);
    return 0;
}
`,it=`/*
 * Huffman coding.
 *
 * Builds an optimal prefix-free code: frequent symbols get short codes, rare
 * ones long codes. Start with one leaf per symbol in a min-priority queue
 * keyed by frequency, then repeatedly merge the two lightest trees until one
 * remains. Left edges are 0, right edges are 1.
 *
 * Ties are broken by creation order (leaves sorted by frequency, then
 * symbol), so the output is deterministic. Works on bytes (ASCII text).
 *
 *   build O(n log n) for n distinct symbols
 *
 * Build & run: gcc -std=c11 -O2 huffman.c -o huffman && ./huffman
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct Node {
    int weight;
    int order; /* tie-breaker: creation order */
    unsigned char symbol;
    int leaf;
    struct Node *left, *right;
} Node;

/* ---- minimal binary min-heap of Node*, ordered by (weight, order) ---- */
static Node *heap[512];
static int heap_size = 0;

static int node_less(const Node *a, const Node *b) {
    return a->weight != b->weight ? a->weight < b->weight : a->order < b->order;
}

static void heap_push(Node *n) {
    int i = heap_size++;
    heap[i] = n;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (!node_less(heap[i], heap[p])) break;
        Node *t = heap[i];
        heap[i] = heap[p];
        heap[p] = t;
        i = p;
    }
}

static Node *heap_pop(void) {
    Node *top = heap[0];
    heap[0] = heap[--heap_size];
    for (int i = 0;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < heap_size && node_less(heap[l], heap[m])) m = l;
        if (r < heap_size && node_less(heap[r], heap[m])) m = r;
        if (m == i) break;
        Node *t = heap[i];
        heap[i] = heap[m];
        heap[m] = t;
        i = m;
    }
    return top;
}

static Node *new_node(int weight, int order, unsigned char symbol, int leaf, Node *left, Node *right) {
    Node *n = malloc(sizeof *n);
    if (!n) abort();
    *n = (Node){weight, order, symbol, leaf, left, right};
    return n;
}

static void free_tree(Node *n) {
    if (!n) return;
    free_tree(n->left);
    free_tree(n->right);
    free(n);
}

Node *build_tree(const char *text) {
    int freq[256] = {0};
    for (const unsigned char *p = (const unsigned char *)text; *p; p++) freq[*p]++;
    int order = 0;
    /* leaves in (frequency, symbol) order */
    for (int w = 1; w <= (int)strlen(text); w++)
        for (int ch = 0; ch < 256; ch++)
            if (freq[ch] == w) heap_push(new_node(w, order++, (unsigned char)ch, 1, NULL, NULL));
    if (heap_size == 0) return NULL;
    while (heap_size > 1) {
        Node *a = heap_pop();
        Node *b = heap_pop();
        heap_push(new_node(a->weight + b->weight, order++, 0, 0, a, b));
    }
    return heap_pop();
}

static void walk(const Node *n, char *prefix, int depth, char codes[256][256]) {
    if (n->leaf) {
        prefix[depth] = '\\0';
        strcpy(codes[n->symbol], depth ? prefix : "0"); /* single-symbol input gets "0" */
        return;
    }
    prefix[depth] = '0';
    walk(n->left, prefix, depth + 1, codes);
    prefix[depth] = '1';
    walk(n->right, prefix, depth + 1, codes);
}

void build_codes(const Node *root, char codes[256][256]) {
    char prefix[256];
    if (root) walk(root, prefix, 0, codes);
}

/* Caller frees the result. */
char *decode(const char *bits, const Node *root) {
    char *out = malloc(strlen(bits) + 1);
    if (!out) abort();
    size_t k = 0;
    if (root->leaf) {
        for (size_t i = 0; bits[i]; i++) out[k++] = (char)root->symbol;
    } else {
        const Node *n = root;
        for (size_t i = 0; bits[i]; i++) {
            n = bits[i] == '0' ? n->left : n->right;
            if (n->leaf) {
                out[k++] = (char)n->symbol;
                n = root;
            }
        }
    }
    out[k] = '\\0';
    return out;
}

int main(void) {
    const char *text = "abracadabra";
    Node *root = build_tree(text);
    static char codes[256][256];
    build_codes(root, codes);
    for (int ch = 0; ch < 256; ch++)
        if (codes[ch][0]) printf("%c: %s\\n", ch, codes[ch]);

    char bits[4096] = "";
    for (const unsigned char *p = (const unsigned char *)text; *p; p++) strcat(bits, codes[*p]);
    printf("encoded: %s\\n", bits);
    printf("bits: %zu (vs %zu as ASCII)\\n", strlen(bits), strlen(text) * 8);
    char *decoded = decode(bits, root);
    printf("decoded: %s\\n", decoded);
    free(decoded);
    free_tree(root);
    return 0;
}
`,at=`/*
 * Insertion sort.
 *
 * Builds a sorted prefix one element at a time: take the next element and
 * shift larger elements right until it fits. Like sorting a hand of cards.
 *
 *   best O(n) (already sorted), average/worst O(n^2), space O(1), stable
 *
 * Build & run: gcc -std=c11 -O2 insertion_sort.c -o insertion_sort && ./insertion_sort
 */
#include <stdio.h>

void insertion_sort(int *a, size_t n) {
    for (size_t i = 1; i < n; i++) {
        int key = a[i];
        size_t j = i;
        while (j > 0 && a[j - 1] > key) {
            a[j] = a[j - 1]; /* shift right */
            j--;
        }
        a[j] = key;
    }
}

static void print_array(const char *label, const int *a, size_t n) {
    printf("%s", label);
    for (size_t i = 0; i < n; i++) printf(" %d", a[i]);
    printf("\\n");
}

int main(void) {
    int data[] = {38, 27, 43, 3, 9, 82, 10, 3};
    size_t n = sizeof data / sizeof data[0];
    print_array("input: ", data, n);
    insertion_sort(data, n);
    print_array("sorted:", data, n);
    return 0;
}
`,ot=`/*
 * Singly linked list with head and tail pointers.
 *
 * Each node stores a value and a pointer to the next node. No contiguous
 * memory or resizing, but reaching index i means walking i links.
 *
 *   push_front / push_back   O(1)
 *   insert_at / remove_at    O(n)
 *   index_of                 O(n)
 *   reverse                  O(n) time, O(1) extra space
 *
 * Build & run: gcc -std=c11 -O2 linked_list.c -o linked_list && ./linked_list
 */
#include <assert.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

typedef struct {
    Node *head;
    Node *tail;
    size_t size;
} LinkedList;

static Node *new_node(int value, Node *next) {
    Node *n = malloc(sizeof *n);
    if (!n) abort();
    n->value = value;
    n->next = next;
    return n;
}

void list_init(LinkedList *l) {
    l->head = l->tail = NULL;
    l->size = 0;
}

void list_free(LinkedList *l) {
    Node *n = l->head;
    while (n) {
        Node *next = n->next;
        free(n);
        n = next;
    }
    list_init(l);
}

void list_push_front(LinkedList *l, int value) {
    l->head = new_node(value, l->head);
    if (!l->tail) l->tail = l->head;
    l->size++;
}

void list_push_back(LinkedList *l, int value) {
    Node *n = new_node(value, NULL);
    if (!l->tail) {
        l->head = l->tail = n;
    } else {
        l->tail->next = n;
        l->tail = n;
    }
    l->size++;
}

void list_insert_at(LinkedList *l, size_t index, int value) {
    assert(index <= l->size);
    if (index == 0) {
        list_push_front(l, value);
        return;
    }
    if (index == l->size) {
        list_push_back(l, value);
        return;
    }
    Node *prev = l->head;
    for (size_t i = 0; i + 1 < index; i++) prev = prev->next;
    prev->next = new_node(value, prev->next);
    l->size++;
}

int list_remove_at(LinkedList *l, size_t index) {
    assert(index < l->size);
    Node *n;
    if (index == 0) {
        n = l->head;
        l->head = n->next;
        if (!l->head) l->tail = NULL;
    } else {
        Node *prev = l->head;
        for (size_t i = 0; i + 1 < index; i++) prev = prev->next;
        n = prev->next;
        prev->next = n->next;
        if (n == l->tail) l->tail = prev;
    }
    int value = n->value;
    free(n);
    l->size--;
    return value;
}

long list_index_of(const LinkedList *l, int value) {
    long i = 0;
    for (Node *n = l->head; n; n = n->next, i++)
        if (n->value == value) return i;
    return -1;
}

/* Remove the first node holding \`value\`. */
bool list_remove(LinkedList *l, int value) {
    long i = list_index_of(l, value);
    if (i < 0) return false;
    list_remove_at(l, (size_t)i);
    return true;
}

void list_reverse(LinkedList *l) {
    Node *prev = NULL, *curr = l->head;
    l->tail = l->head;
    while (curr) {
        Node *next = curr->next;
        curr->next = prev; /* flip the pointer */
        prev = curr;
        curr = next;
    }
    l->head = prev;
}

static void print_list(const char *label, const LinkedList *l) {
    printf("%s:", label);
    for (Node *n = l->head; n; n = n->next) printf(" %d", n->value);
    printf("\\n");
}

int main(void) {
    LinkedList list;
    list_init(&list);
    for (int v = 1; v <= 3; v++) list_push_back(&list, v);
    list_push_front(&list, 0);
    list_insert_at(&list, 2, 9);
    print_list("list", &list);
    printf("remove_at(0): %d\\n", list_remove_at(&list, 0));
    printf("remove(2): %s\\n", list_remove(&list, 2) ? "true" : "false");
    printf("index_of(9): %ld\\n", list_index_of(&list, 9));
    list_reverse(&list);
    print_list("reversed", &list);
    list_free(&list);
    return 0;
}
`,st=`/*
 * Merge sort (top-down).
 *
 * Divide and conquer: split in half, sort each half recursively, then merge
 * the two sorted halves by repeatedly taking the smaller front element.
 *
 *   O(n log n) in every case, space O(n), stable
 *
 * Build & run: gcc -std=c11 -O2 merge_sort.c -o merge_sort && ./merge_sort
 */
#include <stdio.h>
#include <stdlib.h>

static void sort_range(int *a, int *aux, long lo, long hi) {
    if (hi <= lo) return;
    long mid = lo + (hi - lo) / 2;
    sort_range(a, aux, lo, mid);
    sort_range(a, aux, mid + 1, hi);
    for (long k = lo; k <= hi; k++) aux[k] = a[k];
    long i = lo, j = mid + 1;
    for (long k = lo; k <= hi; k++) {
        if (i > mid) a[k] = aux[j++];
        else if (j > hi) a[k] = aux[i++];
        else if (aux[j] < aux[i]) a[k] = aux[j++];
        else a[k] = aux[i++]; /* <= keeps equal elements in order (stable) */
    }
}

void merge_sort(int *a, size_t n) {
    if (n < 2) return;
    int *aux = malloc(n * sizeof *aux); /* one scratch buffer, reused by every merge */
    if (!aux) abort();
    sort_range(a, aux, 0, (long)n - 1);
    free(aux);
}

static void print_array(const char *label, const int *a, size_t n) {
    printf("%s", label);
    for (size_t i = 0; i < n; i++) printf(" %d", a[i]);
    printf("\\n");
}

int main(void) {
    int data[] = {38, 27, 43, 3, 9, 82, 10, 3};
    size_t n = sizeof data / sizeof data[0];
    print_array("input: ", data, n);
    merge_sort(data, n);
    print_array("sorted:", data, n);
    return 0;
}
`,lt=`/*
 * Queue: first in, first out (FIFO), backed by a circular buffer.
 *
 * Items join at the rear and leave from the front. Front and rear indices
 * wrap around instead of shifting elements, so both ends are O(1).
 *
 *   enqueue / dequeue / peek   O(1) amortized
 *
 * Build & run: gcc -std=c11 -O2 queue.c -o queue && ./queue
 */
#include <assert.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *data;
    size_t capacity;
    size_t front;
    size_t size;
} Queue;

void queue_init(Queue *q, size_t capacity) {
    q->data = malloc(capacity * sizeof *q->data);
    if (!q->data) abort();
    q->capacity = capacity;
    q->front = q->size = 0;
}

void queue_free(Queue *q) {
    free(q->data);
    q->data = NULL;
}

static void queue_grow(Queue *q) {
    size_t new_capacity = q->capacity * 2;
    int *next = malloc(new_capacity * sizeof *next);
    if (!next) abort();
    for (size_t i = 0; i < q->size; i++) next[i] = q->data[(q->front + i) % q->capacity];
    free(q->data);
    q->data = next;
    q->capacity = new_capacity;
    q->front = 0;
}

void enqueue(Queue *q, int value) {
    if (q->size == q->capacity) queue_grow(q);
    q->data[(q->front + q->size) % q->capacity] = value;
    q->size++;
}

int dequeue(Queue *q) {
    assert(q->size > 0 && "dequeue from empty queue");
    int value = q->data[q->front];
    q->front = (q->front + 1) % q->capacity;
    q->size--;
    return value;
}

int queue_peek(const Queue *q) {
    assert(q->size > 0 && "peek at empty queue");
    return q->data[q->front];
}

bool queue_is_empty(const Queue *q) { return q->size == 0; }

int main(void) {
    Queue q;
    queue_init(&q, 4);
    for (int v = 1; v <= 5; v++) enqueue(&q, v);
    printf("peek: %d\\n", queue_peek(&q));
    printf("dequeue: %d\\n", dequeue(&q));
    printf("dequeue: %d\\n", dequeue(&q));
    enqueue(&q, 6);
    enqueue(&q, 7);
    printf("size: %zu\\n", q.size);
    printf("drain:");
    while (!queue_is_empty(&q)) printf(" %d", dequeue(&q));
    printf("\\n");
    queue_free(&q);
    return 0;
}
`,ct=`/*
 * Quick sort (Lomuto partition, median-of-three pivot).
 *
 * Pick a pivot, partition so smaller values go left and larger go right, then
 * recurse on each side. The pivot lands in its final position after each
 * pass. Median-of-three avoids the O(n^2) worst case on already-sorted input.
 *
 *   average O(n log n), worst O(n^2), space O(log n), not stable
 *
 * Build & run: gcc -std=c11 -O2 quick_sort.c -o quick_sort && ./quick_sort
 */
#include <stdio.h>

static void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

static long partition(int *a, long lo, long hi) {
    long mid = lo + (hi - lo) / 2;
    /* order a[lo], a[mid], a[hi]; then use the median as the pivot */
    if (a[mid] < a[lo]) swap(&a[mid], &a[lo]);
    if (a[hi] < a[lo]) swap(&a[hi], &a[lo]);
    if (a[mid] < a[hi]) swap(&a[mid], &a[hi]);
    int pivot = a[hi];
    long i = lo;
    for (long j = lo; j < hi; j++)
        if (a[j] < pivot) swap(&a[i++], &a[j]);
    swap(&a[i], &a[hi]);
    return i;
}

static void sort_range(int *a, long lo, long hi) {
    while (lo < hi) {
        long p = partition(a, lo, hi);
        /* recurse into the smaller side to keep stack depth O(log n) */
        if (p - lo < hi - p) {
            sort_range(a, lo, p - 1);
            lo = p + 1;
        } else {
            sort_range(a, p + 1, hi);
            hi = p - 1;
        }
    }
}

void quick_sort(int *a, size_t n) {
    if (n > 1) sort_range(a, 0, (long)n - 1);
}

static void print_array(const char *label, const int *a, size_t n) {
    printf("%s", label);
    for (size_t i = 0; i < n; i++) printf(" %d", a[i]);
    printf("\\n");
}

int main(void) {
    int data[] = {38, 27, 43, 3, 9, 82, 10, 3};
    size_t n = sizeof data / sizeof data[0];
    print_array("input: ", data, n);
    quick_sort(data, n);
    print_array("sorted:", data, n);
    return 0;
}
`,dt=`/*
 * Red-black tree (CLRS algorithm, with a shared NIL sentinel).
 *
 * A self-balancing binary search tree. Rules:
 *   1. Every node is red or black.     2. The root is black.
 *   3. A red node has no red children. 4. Every root-to-leaf path has the same
 *                                         number of black nodes (black-height).
 * Recoloring and rotations after insert/delete keep height <= 2 log2(n + 1).
 *
 *   search / insert / delete   O(log n)
 *
 * Build & run: gcc -std=c11 -O2 red_black_tree.c -o red_black_tree && ./red_black_tree
 */
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

typedef enum { RED, BLACK } Color;

typedef struct RBNode {
    int key;
    Color color;
    struct RBNode *left, *right, *parent;
} RBNode;

typedef struct {
    RBNode *nil;
    RBNode *root;
} RBTree;

void rb_init(RBTree *t) {
    t->nil = malloc(sizeof *t->nil);
    if (!t->nil) abort();
    t->nil->key = 0;
    t->nil->color = BLACK;
    t->nil->left = t->nil->right = t->nil->parent = t->nil;
    t->root = t->nil;
}

static void destroy(RBTree *t, RBNode *n) {
    if (n == t->nil) return;
    destroy(t, n->left);
    destroy(t, n->right);
    free(n);
}

void rb_free(RBTree *t) {
    destroy(t, t->root);
    free(t->nil);
}

bool rb_contains(const RBTree *t, int key) {
    RBNode *n = t->root;
    while (n != t->nil) {
        if (key == n->key) return true;
        n = key < n->key ? n->left : n->right;
    }
    return false;
}

static void left_rotate(RBTree *t, RBNode *x) {
    RBNode *y = x->right;
    x->right = y->left;
    if (y->left != t->nil) y->left->parent = x;
    y->parent = x->parent;
    if (x->parent == t->nil) t->root = y;
    else if (x == x->parent->left) x->parent->left = y;
    else x->parent->right = y;
    y->left = x;
    x->parent = y;
}

static void right_rotate(RBTree *t, RBNode *x) {
    RBNode *y = x->left;
    x->left = y->right;
    if (y->right != t->nil) y->right->parent = x;
    y->parent = x->parent;
    if (x->parent == t->nil) t->root = y;
    else if (x == x->parent->right) x->parent->right = y;
    else x->parent->left = y;
    y->right = x;
    x->parent = y;
}

static void insert_fixup(RBTree *t, RBNode *z) {
    while (z->parent->color == RED) {
        RBNode *g = z->parent->parent;
        if (z->parent == g->left) {
            RBNode *uncle = g->right;
            if (uncle->color == RED) { /* case 1: recolor */
                z->parent->color = uncle->color = BLACK;
                g->color = RED;
                z = g;
            } else {
                if (z == z->parent->right) { /* case 2: inner child */
                    z = z->parent;
                    left_rotate(t, z);
                }
                z->parent->color = BLACK; /* case 3: outer child */
                g->color = RED;
                right_rotate(t, g);
            }
        } else { /* mirror image */
            RBNode *uncle = g->left;
            if (uncle->color == RED) {
                z->parent->color = uncle->color = BLACK;
                g->color = RED;
                z = g;
            } else {
                if (z == z->parent->left) {
                    z = z->parent;
                    right_rotate(t, z);
                }
                z->parent->color = BLACK;
                g->color = RED;
                left_rotate(t, g);
            }
        }
    }
    t->root->color = BLACK;
}

void rb_insert(RBTree *t, int key) {
    RBNode *parent = t->nil, *n = t->root;
    while (n != t->nil) {
        parent = n;
        if (key == n->key) return; /* no duplicates */
        n = key < n->key ? n->left : n->right;
    }
    RBNode *z = malloc(sizeof *z);
    if (!z) abort();
    z->key = key;
    z->color = RED;
    z->left = z->right = t->nil;
    z->parent = parent;
    if (parent == t->nil) t->root = z;
    else if (key < parent->key) parent->left = z;
    else parent->right = z;
    insert_fixup(t, z);
}

static void transplant(RBTree *t, RBNode *u, RBNode *v) {
    if (u->parent == t->nil) t->root = v;
    else if (u == u->parent->left) u->parent->left = v;
    else u->parent->right = v;
    v->parent = u->parent;
}

static RBNode *minimum(const RBTree *t, RBNode *n) {
    while (n->left != t->nil) n = n->left;
    return n;
}

static void delete_fixup(RBTree *t, RBNode *x) {
    while (x != t->root && x->color == BLACK) {
        if (x == x->parent->left) {
            RBNode *w = x->parent->right;
            if (w->color == RED) { /* case 1 */
                w->color = BLACK;
                x->parent->color = RED;
                left_rotate(t, x->parent);
                w = x->parent->right;
            }
            if (w->left->color == BLACK && w->right->color == BLACK) { /* case 2 */
                w->color = RED;
                x = x->parent;
            } else {
                if (w->right->color == BLACK) { /* case 3 */
                    w->left->color = BLACK;
                    w->color = RED;
                    right_rotate(t, w);
                    w = x->parent->right;
                }
                w->color = x->parent->color; /* case 4 */
                x->parent->color = BLACK;
                w->right->color = BLACK;
                left_rotate(t, x->parent);
                x = t->root;
            }
        } else { /* mirror image */
            RBNode *w = x->parent->left;
            if (w->color == RED) {
                w->color = BLACK;
                x->parent->color = RED;
                right_rotate(t, x->parent);
                w = x->parent->left;
            }
            if (w->right->color == BLACK && w->left->color == BLACK) {
                w->color = RED;
                x = x->parent;
            } else {
                if (w->left->color == BLACK) {
                    w->right->color = BLACK;
                    w->color = RED;
                    left_rotate(t, w);
                    w = x->parent->left;
                }
                w->color = x->parent->color;
                x->parent->color = BLACK;
                w->left->color = BLACK;
                right_rotate(t, x->parent);
                x = t->root;
            }
        }
    }
    x->color = BLACK;
}

bool rb_delete(RBTree *t, int key) {
    RBNode *z = t->root;
    while (z != t->nil && z->key != key) z = key < z->key ? z->left : z->right;
    if (z == t->nil) return false;
    RBNode *y = z, *x;
    Color y_color = y->color;
    if (z->left == t->nil) {
        x = z->right;
        transplant(t, z, z->right);
    } else if (z->right == t->nil) {
        x = z->left;
        transplant(t, z, z->left);
    } else {
        y = minimum(t, z->right); /* in-order successor */
        y_color = y->color;
        x = y->right;
        if (y->parent == z) {
            x->parent = y;
        } else {
            transplant(t, y, y->right);
            y->right = z->right;
            y->right->parent = y;
        }
        transplant(t, z, y);
        y->left = z->left;
        y->left->parent = y;
        y->color = z->color;
    }
    free(z);
    if (y_color == BLACK) delete_fixup(t, x);
    return true;
}

static void print_in_order(const RBTree *t, const RBNode *n) {
    if (n == t->nil) return;
    print_in_order(t, n->left);
    printf(" %d", n->key);
    print_in_order(t, n->right);
}

static int check(const RBTree *t, const RBNode *n) {
    if (n == t->nil) return 0;
    if (n->color == RED && (n->left->color == RED || n->right->color == RED)) return -1;
    int lh = check(t, n->left), rh = check(t, n->right);
    if (lh == -1 || rh == -1 || lh != rh) return -1;
    return lh + (n->color == BLACK ? 1 : 0);
}

/* Black-height, or -1 if any red-black rule is broken. */
int rb_black_height(const RBTree *t) { return t->root->color == BLACK ? check(t, t->root) : -1; }

int main(void) {
    RBTree t;
    rb_init(&t);
    for (int k = 1; k <= 10; k++) rb_insert(&t, k);
    printf("in-order:");
    print_in_order(&t, t.root);
    printf("\\nroot: %d black-height: %d\\n", t.root->key, rb_black_height(&t));
    int to_delete[] = {4, 1, 7};
    for (int i = 0; i < 3; i++) rb_delete(&t, to_delete[i]);
    printf("after deleting 4 1 7:");
    print_in_order(&t, t.root);
    printf("\\nroot: %d black-height: %d\\n", t.root->key, rb_black_height(&t));
    printf("contains(5): %s contains(7): %s\\n", rb_contains(&t, 5) ? "true" : "false",
           rb_contains(&t, 7) ? "true" : "false");
    rb_free(&t);
    return 0;
}
`,ut=`/*
 * Stack: last in, first out (LIFO), backed by a growable array.
 *
 *   push / pop / peek   O(1) amortized
 *
 * Build & run: gcc -std=c11 -O2 stack.c -o stack && ./stack
 */
#include <assert.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *items;
    size_t size;
    size_t capacity;
} Stack;

void stack_init(Stack *s) {
    s->capacity = 4;
    s->size = 0;
    s->items = malloc(s->capacity * sizeof *s->items);
    if (!s->items) abort();
}

void stack_free(Stack *s) {
    free(s->items);
    s->items = NULL;
}

void stack_push(Stack *s, int value) {
    if (s->size == s->capacity) {
        s->capacity *= 2;
        int *grown = realloc(s->items, s->capacity * sizeof *s->items);
        if (!grown) abort();
        s->items = grown;
    }
    s->items[s->size++] = value;
}

int stack_pop(Stack *s) {
    assert(s->size > 0 && "pop from empty stack (underflow)");
    return s->items[--s->size];
}

int stack_peek(const Stack *s) {
    assert(s->size > 0 && "peek at empty stack");
    return s->items[s->size - 1];
}

bool stack_is_empty(const Stack *s) { return s->size == 0; }

int main(void) {
    Stack s;
    stack_init(&s);
    stack_push(&s, 10);
    stack_push(&s, 20);
    stack_push(&s, 30);
    printf("peek: %d\\n", stack_peek(&s));
    printf("pop: %d\\n", stack_pop(&s));
    printf("pop: %d\\n", stack_pop(&s));
    printf("size: %zu\\n", s.size);
    printf("pop: %d\\n", stack_pop(&s));
    printf("is_empty: %s\\n", stack_is_empty(&s) ? "true" : "false");
    stack_free(&s);
    return 0;
}
`,pt=`/**
 * A* search on a weighted grid.
 *
 * Like Dijkstra, but ranks cells by f = g + h, where g is the cost so far and
 * h is the Manhattan distance to the goal. The heuristic never overestimates,
 * so A* still finds the cheapest path while exploring far fewer cells.
 *
 *   time O((V + E) log V) worst case, usually much less
 *
 * Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
 * Build & run: g++ -std=c++17 -O2 a_star.cpp -o a_star && ./a_star
 */
#include <climits>
#include <functional>
#include <queue>
#include <tuple>
#include <cstdlib>
#include <iostream>
#include <set>
#include <string>
#include <utility>
#include <vector>

using Cell = std::pair<int, int>;

const std::vector<std::string> GRID = {
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
};
const int DIRS[4][2] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};  // up, right, down, left

Cell find(const std::vector<std::string>& grid, char ch) {
    for (int r = 0; r < (int)grid.size(); ++r) {
        auto c = grid[r].find(ch);
        if (c != std::string::npos) return {r, (int)c};
    }
    std::abort();
}

// Walk the prev[] links back from the goal; prev of the start is {-1, -1}.
std::vector<Cell> buildPath(const std::vector<std::vector<Cell>>& prev, Cell goal) {
    std::vector<Cell> path;
    for (Cell c = goal; c.first != -1; c = prev[c.first][c.second]) path.insert(path.begin(), c);
    return path;
}

void draw(const std::vector<std::string>& grid, const std::vector<Cell>& path, const std::string& marks) {
    std::set<Cell> on(path.begin(), path.end());
    for (int r = 0; r < (int)grid.size(); ++r) {
        std::string row = grid[r];
        for (int c = 0; c < (int)row.size(); ++c)
            if (on.count({r, c}) && marks.find(row[c]) != std::string::npos) row[c] = '*';
        std::cout << row << "\\n";
    }
}

int cost(char ch) { return ch == '~' ? 5 : 1; }

// Returns the cheapest cost (or -1 if unreachable) and fills \`path\`.
int aStar(const std::vector<std::string>& grid, Cell start, Cell goal, std::vector<Cell>& path) {
    const int rows = grid.size(), cols = grid[0].size();
    auto h = [&](int r, int c) { return std::abs(r - goal.first) + std::abs(c - goal.second); };
    std::vector<std::vector<int>> g(rows, std::vector<int>(cols, INT_MAX));
    std::vector<std::vector<bool>> closed(rows, std::vector<bool>(cols, false));
    std::vector<std::vector<Cell>> prev(rows, std::vector<Cell>(cols, {-1, -1}));
    using Entry = std::tuple<int, int, int, int>;  // (f, g, row, col)
    std::priority_queue<Entry, std::vector<Entry>, std::greater<Entry>> open;
    g[start.first][start.second] = 0;
    open.push({h(start.first, start.second), 0, start.first, start.second});
    while (!open.empty()) {
        auto [f, cg, r, c] = open.top();
        open.pop();
        (void)f;
        if (closed[r][c]) continue;
        closed[r][c] = true;
        if (Cell{r, c} == goal) break;
        for (auto& dir : DIRS) {
            int nr = r + dir[0], nc = c + dir[1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] == '#') continue;
            int ng = cg + cost(grid[nr][nc]);
            if (ng < g[nr][nc]) {
                g[nr][nc] = ng;
                prev[nr][nc] = {r, c};
                open.push({ng + h(nr, nc), ng, nr, nc});
            }
        }
    }
    if (!closed[goal.first][goal.second]) return -1;
    path = buildPath(prev, goal);
    return g[goal.first][goal.second];
}

int main() {
    std::vector<Cell> path;
    int c = aStar(GRID, find(GRID, 'S'), find(GRID, 'E'), path);
    std::cout << "cost: " << c << "\\n";
    draw(GRID, path, ".~");
}
`,ht=`/**
 * Breadth-first search on a grid.
 *
 * Explores outward in rings from the start using a FIFO queue, so the first
 * time it reaches the goal it has found a path with the fewest steps.
 * Ignores weights.
 *
 *   time O(V + E), space O(V)
 *
 * Grid legend: S start, E end, # wall, ~ heavy cell (BFS treats it as normal).
 * Build & run: g++ -std=c++17 -O2 bfs.cpp -o bfs && ./bfs
 */
#include <queue>
#include <cstdlib>
#include <iostream>
#include <set>
#include <string>
#include <utility>
#include <vector>

using Cell = std::pair<int, int>;

const std::vector<std::string> GRID = {
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
};
const int DIRS[4][2] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};  // up, right, down, left

Cell find(const std::vector<std::string>& grid, char ch) {
    for (int r = 0; r < (int)grid.size(); ++r) {
        auto c = grid[r].find(ch);
        if (c != std::string::npos) return {r, (int)c};
    }
    std::abort();
}

// Walk the prev[] links back from the goal; prev of the start is {-1, -1}.
std::vector<Cell> buildPath(const std::vector<std::vector<Cell>>& prev, Cell goal) {
    std::vector<Cell> path;
    for (Cell c = goal; c.first != -1; c = prev[c.first][c.second]) path.insert(path.begin(), c);
    return path;
}

void draw(const std::vector<std::string>& grid, const std::vector<Cell>& path, const std::string& marks) {
    std::set<Cell> on(path.begin(), path.end());
    for (int r = 0; r < (int)grid.size(); ++r) {
        std::string row = grid[r];
        for (int c = 0; c < (int)row.size(); ++c)
            if (on.count({r, c}) && marks.find(row[c]) != std::string::npos) row[c] = '*';
        std::cout << row << "\\n";
    }
}

// Shortest path as a list of (row, col), or empty if unreachable.
std::vector<Cell> bfs(const std::vector<std::string>& grid, Cell start, Cell goal) {
    const int rows = grid.size(), cols = grid[0].size();
    std::vector<std::vector<bool>> seen(rows, std::vector<bool>(cols, false));
    std::vector<std::vector<Cell>> prev(rows, std::vector<Cell>(cols, {-1, -1}));
    std::queue<Cell> q;
    q.push(start);
    seen[start.first][start.second] = true;
    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();
        if (Cell{r, c} == goal) break;
        for (auto& d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] == '#' || seen[nr][nc]) continue;
            seen[nr][nc] = true;
            prev[nr][nc] = {r, c};
            q.push({nr, nc});
        }
    }
    if (!seen[goal.first][goal.second]) return {};
    return buildPath(prev, goal);
}

int main() {
    auto path = bfs(GRID, find(GRID, 'S'), find(GRID, 'E'));
    std::cout << "steps: " << (int)path.size() - 1 << "\\n";
    draw(GRID, path, ".");
}
`,ft=`/**
 * Binary min-heap stored in an array.
 *
 * A complete binary tree where every parent is <= its children, so the
 * smallest value is always at index 0. Children of i are 2i+1 and 2i+2;
 * the parent is (i-1)/2. Pass a different Compare for other orderings.
 *
 *   peek            O(1)
 *   push / pop      O(log n)
 *   heapify (build) O(n)
 *
 * Build & run: g++ -std=c++17 -O2 binary_heap.cpp -o binary_heap && ./binary_heap
 */
#include <cstddef>
#include <functional>
#include <iostream>
#include <stdexcept>
#include <utility>
#include <vector>

template <typename T, typename Less = std::less<T>>
class MinHeap {
public:
    MinHeap() = default;

    // Floyd's bottom-up build: sift down every internal node, last first.
    explicit MinHeap(std::vector<T> values) : data_(std::move(values)) {
        for (std::size_t i = data_.size() / 2; i-- > 0;) siftDown(i);
    }

    std::size_t size() const { return data_.size(); }
    bool empty() const { return data_.empty(); }
    const std::vector<T>& raw() const { return data_; }

    const T& peek() const {
        if (data_.empty()) throw std::out_of_range("peek at empty heap");
        return data_[0];
    }

    void push(const T& value) {
        data_.push_back(value);
        siftUp(data_.size() - 1);
    }

    T pop() {
        if (data_.empty()) throw std::out_of_range("pop from empty heap");
        T top = data_[0];
        data_[0] = data_.back();  // move last element to the root...
        data_.pop_back();
        if (!data_.empty()) siftDown(0);  // ...and let it sink
        return top;
    }

private:
    std::vector<T> data_;
    Less less_;

    void siftUp(std::size_t i) {
        while (i > 0) {
            std::size_t parent = (i - 1) / 2;
            if (!less_(data_[i], data_[parent])) break;
            std::swap(data_[i], data_[parent]);
            i = parent;
        }
    }

    void siftDown(std::size_t i) {
        const std::size_t n = data_.size();
        for (;;) {
            std::size_t left = 2 * i + 1, right = left + 1, smallest = i;
            if (left < n && less_(data_[left], data_[smallest])) smallest = left;
            if (right < n && less_(data_[right], data_[smallest])) smallest = right;
            if (smallest == i) return;
            std::swap(data_[i], data_[smallest]);
            i = smallest;
        }
    }
};

int main() {
    MinHeap<int> h;
    for (int v : {5, 3, 8, 1, 9, 2}) h.push(v);
    std::cout << "peek: " << h.peek() << "\\n";
    std::cout << "extracted:";
    while (!h.empty()) std::cout << " " << h.pop();
    std::cout << "\\n";
    MinHeap<int> built({9, 4, 7, 1, 8, 2});
    std::cout << "heapify:";
    for (int v : built.raw()) std::cout << " " << v;
    std::cout << "\\n";
}
`,gt=`/**
 * Bubble sort.
 *
 * Repeatedly walks the array swapping adjacent out-of-order pairs. After each
 * pass the largest remaining value has "bubbled" to the end. Stops early if a
 * pass makes no swaps.
 *
 *   best O(n) (already sorted), average/worst O(n^2), space O(1), stable
 *
 * Build & run: g++ -std=c++17 -O2 bubble_sort.cpp -o bubble_sort && ./bubble_sort
 */
#include <cstddef>
#include <iostream>
#include <utility>
#include <vector>

template <typename T>
void bubbleSort(std::vector<T>& a) {
    const std::size_t n = a.size();
    for (std::size_t i = 0; i + 1 < n; ++i) {
        bool swapped = false;
        for (std::size_t j = 0; j + 1 < n - i; ++j) {
            if (a[j + 1] < a[j]) {
                std::swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}

int main() {
    std::vector<int> data = {38, 27, 43, 3, 9, 82, 10, 3};
    std::cout << "input: ";
    for (int v : data) std::cout << " " << v;
    std::cout << "\\n";
    bubbleSort(data);
    std::cout << "sorted:";
    for (int v : data) std::cout << " " << v;
    std::cout << "\\n";
}
`,_t=`/**
 * Circular array (ring buffer) used as a double-ended queue.
 *
 * A fixed block of memory whose end wraps around to its start. \`head\` marks
 * the front and every position is computed modulo the capacity, so adding or
 * removing at either end never shifts elements. Grows x2 when full.
 *
 *   push/pop front   O(1)
 *   push/pop back    O(1)
 *   get(i)           O(1)   physical index = (head + i) % capacity
 *
 * Build & run: g++ -std=c++17 -O2 circular_array.cpp -o circular_array && ./circular_array
 */
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <vector>

template <typename T>
class CircularArray {
public:
    explicit CircularArray(std::size_t capacity = 4) : data_(capacity) {}

    std::size_t size() const { return size_; }
    std::size_t capacity() const { return data_.size(); }

    void pushBack(const T& value) {
        if (size_ == capacity()) grow();
        data_[(head_ + size_) % capacity()] = value;
        ++size_;
    }

    void pushFront(const T& value) {
        if (size_ == capacity()) grow();
        head_ = (head_ + capacity() - 1) % capacity();
        data_[head_] = value;
        ++size_;
    }

    T popFront() {
        if (size_ == 0) throw std::out_of_range("pop from empty buffer");
        T value = data_[head_];
        head_ = (head_ + 1) % capacity();
        --size_;
        return value;
    }

    T popBack() {
        if (size_ == 0) throw std::out_of_range("pop from empty buffer");
        --size_;
        return data_[(head_ + size_) % capacity()];
    }

    const T& get(std::size_t i) const {
        if (i >= size_) throw std::out_of_range("index out of range");
        return data_[(head_ + i) % capacity()];
    }

private:
    std::vector<T> data_;  // used only as raw fixed-size storage
    std::size_t head_ = 0;
    std::size_t size_ = 0;

    void grow() {
        std::vector<T> next(capacity() * 2);
        for (std::size_t i = 0; i < size_; ++i) next[i] = data_[(head_ + i) % capacity()];  // unroll
        data_.swap(next);
        head_ = 0;
    }
};

int main() {
    CircularArray<int> ring(4);
    for (int v : {1, 2, 3}) ring.pushBack(v);
    ring.pushFront(0);
    ring.pushBack(4);  // full -> grows to 8
    std::cout << "contents:";
    for (std::size_t i = 0; i < ring.size(); ++i) std::cout << " " << ring.get(i);
    std::cout << "\\ncapacity: " << ring.capacity() << "\\n";
    std::cout << "popFront: " << ring.popFront() << "\\n";
    std::cout << "popBack: " << ring.popBack() << "\\n";
    std::cout << "get(1): " << ring.get(1) << "\\n";
    std::cout << "size: " << ring.size() << "\\n";
}
`,mt=`/**
 * Circular singly linked list, tracked by a single tail pointer.
 *
 * The last node points back to the first instead of to null, so head is just
 * tail->next and both ends are reachable in O(1).
 *
 *   insertFront / insertBack   O(1)
 *   deleteFront                O(1)
 *   deleteBack                 O(n)  (must find the node before tail)
 *   rotate                     O(1)
 *
 * Includes the Josephus problem: n people in a circle, every k-th eliminated.
 *
 * Build & run: g++ -std=c++17 -O2 circular_linked_list.cpp -o circular_linked_list && ./circular_linked_list
 */
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <vector>

template <typename T>
class CircularLinkedList {
public:
    struct Node {
        T value;
        Node* next;
    };

    CircularLinkedList() = default;
    ~CircularLinkedList() {
        while (tail_) deleteFront();
    }
    CircularLinkedList(const CircularLinkedList&) = delete;
    CircularLinkedList& operator=(const CircularLinkedList&) = delete;

    std::size_t size() const { return size_; }

    void insertFront(const T& value) {
        Node* node = new Node{value, nullptr};
        if (!tail_) {
            node->next = node;
            tail_ = node;
        } else {
            node->next = tail_->next;
            tail_->next = node;
        }
        ++size_;
    }

    void insertBack(const T& value) {
        insertFront(value);
        tail_ = tail_->next;  // the new front becomes the tail
    }

    T deleteFront() {
        if (!tail_) throw std::out_of_range("delete from empty list");
        Node* head = tail_->next;
        if (head == tail_) tail_ = nullptr;
        else tail_->next = head->next;
        T value = head->value;
        delete head;
        --size_;
        return value;
    }

    T deleteBack() {
        if (!tail_) throw std::out_of_range("delete from empty list");
        Node* old = tail_;
        if (old->next == old) {
            tail_ = nullptr;
        } else {
            Node* prev = old->next;
            while (prev->next != old) prev = prev->next;  // walk around to the node before tail
            prev->next = old->next;
            tail_ = prev;
        }
        T value = old->value;
        delete old;
        --size_;
        return value;
    }

    // Move the head to the back.
    void rotate() {
        if (tail_) tail_ = tail_->next;
    }

    std::vector<T> toVector() const {
        std::vector<T> out;
        if (!tail_) return out;
        Node* node = tail_->next;
        do {  // stop when we come back around to head
            out.push_back(node->value);
            node = node->next;
        } while (node != tail_->next);
        return out;
    }

    // Elimination order for people 1..n, every k-th out; returns the survivor.
    static int josephus(int n, int k, std::vector<int>& order) {
        CircularLinkedList<int> circle;
        for (int i = 1; i <= n; ++i) circle.insertBack(i);
        typename CircularLinkedList<int>::Node* prev = circle.tail_;
        while (circle.size_ > 1) {
            for (int s = 0; s < k - 1; ++s) prev = prev->next;
            auto* victim = prev->next;
            prev->next = victim->next;  // unlink
            if (victim == circle.tail_) circle.tail_ = prev;
            --circle.size_;
            order.push_back(victim->value);
            delete victim;
        }
        return circle.tail_->value;
    }

private:
    Node* tail_ = nullptr;
    std::size_t size_ = 0;
};

void print(const char* label, const std::vector<int>& v) {
    std::cout << label << ":";
    for (int x : v) std::cout << " " << x;
    std::cout << "\\n";
}

int main() {
    CircularLinkedList<int> c;
    for (int v = 1; v <= 5; ++v) c.insertBack(v);
    c.insertFront(0);
    print("list", c.toVector());
    c.rotate();
    print("rotated", c.toVector());
    std::cout << "deleteFront: " << c.deleteFront() << "\\n";
    std::cout << "deleteBack: " << c.deleteBack() << "\\n";
    print("list", c.toVector());
    std::vector<int> order;
    int survivor = CircularLinkedList<int>::josephus(7, 3, order);
    std::cout << "josephus(7,3) order:";
    for (int x : order) std::cout << " " << x;
    std::cout << " survivor: " << survivor << "\\n";
}
`,vt=`/**
 * Depth-first search on a grid (iterative, with an explicit stack).
 *
 * Dives as deep as possible along one branch before backtracking. It finds
 * *a* path, but usually not the shortest one.
 *
 *   time O(V + E), space O(V)
 *
 * Grid legend: S start, E end, # wall.
 * Build & run: g++ -std=c++17 -O2 dfs.cpp -o dfs && ./dfs
 */
#include <stack>
#include <cstdlib>
#include <iostream>
#include <set>
#include <string>
#include <utility>
#include <vector>

using Cell = std::pair<int, int>;

const std::vector<std::string> GRID = {
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
};
const int DIRS[4][2] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};  // up, right, down, left

Cell find(const std::vector<std::string>& grid, char ch) {
    for (int r = 0; r < (int)grid.size(); ++r) {
        auto c = grid[r].find(ch);
        if (c != std::string::npos) return {r, (int)c};
    }
    std::abort();
}

// Walk the prev[] links back from the goal; prev of the start is {-1, -1}.
std::vector<Cell> buildPath(const std::vector<std::vector<Cell>>& prev, Cell goal) {
    std::vector<Cell> path;
    for (Cell c = goal; c.first != -1; c = prev[c.first][c.second]) path.insert(path.begin(), c);
    return path;
}

void draw(const std::vector<std::string>& grid, const std::vector<Cell>& path, const std::string& marks) {
    std::set<Cell> on(path.begin(), path.end());
    for (int r = 0; r < (int)grid.size(); ++r) {
        std::string row = grid[r];
        for (int c = 0; c < (int)row.size(); ++c)
            if (on.count({r, c}) && marks.find(row[c]) != std::string::npos) row[c] = '*';
        std::cout << row << "\\n";
    }
}

std::vector<Cell> dfs(const std::vector<std::string>& grid, Cell start, Cell goal) {
    const int rows = grid.size(), cols = grid[0].size();
    std::vector<std::vector<bool>> seen(rows, std::vector<bool>(cols, false));
    std::vector<std::vector<Cell>> prev(rows, std::vector<Cell>(cols, {-1, -1}));
    std::stack<Cell> st;
    st.push(start);
    while (!st.empty()) {
        auto [r, c] = st.top();
        st.pop();
        if (seen[r][c]) continue;
        seen[r][c] = true;
        if (Cell{r, c} == goal) break;
        for (int d = 3; d >= 0; --d) {  // push in reverse so "up" is explored first
            int nr = r + DIRS[d][0], nc = c + DIRS[d][1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] == '#' || seen[nr][nc]) continue;
            prev[nr][nc] = {r, c};
            st.push({nr, nc});
        }
    }
    if (!seen[goal.first][goal.second]) return {};
    return buildPath(prev, goal);
}

int main() {
    auto path = dfs(GRID, find(GRID, 'S'), find(GRID, 'E'));
    std::cout << std::boolalpha << "found: " << !path.empty() << " steps: " << (int)path.size() - 1 << "\\n";
    draw(GRID, path, ".");
}
`,yt=`/**
 * Dijkstra's shortest path on a weighted grid.
 *
 * Always expands the unvisited cell with the lowest total cost so far
 * (min-heap). Finds the cheapest path when all weights are non-negative.
 *
 *   time O((V + E) log V), space O(V)
 *
 * Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
 * Build & run: g++ -std=c++17 -O2 dijkstra.cpp -o dijkstra && ./dijkstra
 */
#include <climits>
#include <functional>
#include <queue>
#include <tuple>
#include <cstdlib>
#include <iostream>
#include <set>
#include <string>
#include <utility>
#include <vector>

using Cell = std::pair<int, int>;

const std::vector<std::string> GRID = {
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
};
const int DIRS[4][2] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};  // up, right, down, left

Cell find(const std::vector<std::string>& grid, char ch) {
    for (int r = 0; r < (int)grid.size(); ++r) {
        auto c = grid[r].find(ch);
        if (c != std::string::npos) return {r, (int)c};
    }
    std::abort();
}

// Walk the prev[] links back from the goal; prev of the start is {-1, -1}.
std::vector<Cell> buildPath(const std::vector<std::vector<Cell>>& prev, Cell goal) {
    std::vector<Cell> path;
    for (Cell c = goal; c.first != -1; c = prev[c.first][c.second]) path.insert(path.begin(), c);
    return path;
}

void draw(const std::vector<std::string>& grid, const std::vector<Cell>& path, const std::string& marks) {
    std::set<Cell> on(path.begin(), path.end());
    for (int r = 0; r < (int)grid.size(); ++r) {
        std::string row = grid[r];
        for (int c = 0; c < (int)row.size(); ++c)
            if (on.count({r, c}) && marks.find(row[c]) != std::string::npos) row[c] = '*';
        std::cout << row << "\\n";
    }
}

int cost(char ch) { return ch == '~' ? 5 : 1; }

// Returns the cheapest cost (or -1 if unreachable) and fills \`path\`.
int dijkstra(const std::vector<std::string>& grid, Cell start, Cell goal, std::vector<Cell>& path) {
    const int rows = grid.size(), cols = grid[0].size();
    std::vector<std::vector<int>> dist(rows, std::vector<int>(cols, INT_MAX));
    std::vector<std::vector<bool>> done(rows, std::vector<bool>(cols, false));
    std::vector<std::vector<Cell>> prev(rows, std::vector<Cell>(cols, {-1, -1}));
    using Entry = std::tuple<int, int, int>;  // (dist, row, col)
    std::priority_queue<Entry, std::vector<Entry>, std::greater<Entry>> pq;
    dist[start.first][start.second] = 0;
    pq.push({0, start.first, start.second});
    while (!pq.empty()) {
        auto [d, r, c] = pq.top();
        pq.pop();
        if (done[r][c]) continue;  // stale queue entry
        done[r][c] = true;
        if (Cell{r, c} == goal) break;
        for (auto& dir : DIRS) {
            int nr = r + dir[0], nc = c + dir[1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] == '#') continue;
            int nd = d + cost(grid[nr][nc]);
            if (nd < dist[nr][nc]) {
                dist[nr][nc] = nd;
                prev[nr][nc] = {r, c};
                pq.push({nd, nr, nc});
            }
        }
    }
    if (!done[goal.first][goal.second]) return -1;
    path = buildPath(prev, goal);
    return dist[goal.first][goal.second];
}

int main() {
    std::vector<Cell> path;
    int c = dijkstra(GRID, find(GRID, 'S'), find(GRID, 'E'), path);
    std::cout << "cost: " << c << "\\n";
    draw(GRID, path, ".~");
}
`,bt=`/**
 * Dynamic array (like std::vector, Java's ArrayList, Python's list).
 *
 * Elements live in one contiguous block with spare capacity. When it fills up
 * we allocate a block twice as big and copy everything over, so append is
 * O(1) amortized. When it drops to 1/4 full we halve the capacity.
 *
 *   get / set        O(1)
 *   append / pop     O(1) amortized
 *   insert / remove  O(n)   (elements after i must shift)
 *
 * Build & run: g++ -std=c++17 -O2 dynamic_array.cpp -o dynamic_array && ./dynamic_array
 */
#include <cstddef>
#include <iostream>
#include <stdexcept>

template <typename T>
class DynamicArray {
public:
    explicit DynamicArray(std::size_t capacity = 4) : data_(new T[capacity]), capacity_(capacity) {}
    ~DynamicArray() { delete[] data_; }
    DynamicArray(const DynamicArray&) = delete;
    DynamicArray& operator=(const DynamicArray&) = delete;

    std::size_t size() const { return size_; }
    std::size_t capacity() const { return capacity_; }

    T& operator[](std::size_t i) {
        check(i);
        return data_[i];
    }

    void append(const T& value) {
        if (size_ == capacity_) resize(capacity_ * 2);
        data_[size_++] = value;
    }

    void insert(std::size_t i, const T& value) {
        if (i > size_) throw std::out_of_range("index out of range");
        if (size_ == capacity_) resize(capacity_ * 2);
        for (std::size_t k = size_; k > i; --k) data_[k] = data_[k - 1];  // shift right
        data_[i] = value;
        ++size_;
    }

    T remove(std::size_t i) {
        check(i);
        T value = data_[i];
        for (std::size_t k = i; k + 1 < size_; ++k) data_[k] = data_[k + 1];  // shift left
        --size_;
        maybeShrink();
        return value;
    }

    T pop() {
        if (size_ == 0) throw std::out_of_range("pop from empty array");
        T value = data_[--size_];
        maybeShrink();
        return value;
    }

    const T* begin() const { return data_; }
    const T* end() const { return data_ + size_; }

private:
    T* data_;
    std::size_t capacity_;
    std::size_t size_ = 0;

    void check(std::size_t i) const {
        if (i >= size_) throw std::out_of_range("index out of range");
    }

    void resize(std::size_t newCapacity) {
        T* next = new T[newCapacity];
        for (std::size_t i = 0; i < size_; ++i) next[i] = data_[i];  // O(n) copy
        delete[] data_;
        data_ = next;
        capacity_ = newCapacity;
    }

    void maybeShrink() {
        if (size_ > 0 && size_ <= capacity_ / 4 && capacity_ > 4) resize(capacity_ / 2);
    }
};

int main() {
    DynamicArray<int> arr;
    for (int i = 0; i < 9; ++i) arr.append(i * i);
    std::cout << "size: " << arr.size() << " capacity: " << arr.capacity() << "\\n";
    std::cout << "get(3): " << arr[3] << "\\n";
    arr.insert(0, 100);
    std::cout << "remove(4): " << arr.remove(4) << "\\n";
    std::cout << "contents:";
    for (int v : arr) std::cout << " " << v;
    std::cout << "\\n";
    while (arr.size() > 2) arr.pop();
    std::cout << "size: " << arr.size() << " capacity: " << arr.capacity() << "\\n";
}
`,kt=`/**
 * Heap sort.
 *
 * Phase 1 rearranges the array into a max-heap in place (largest at index 0).
 * Phase 2 repeatedly swaps the root to the end, shrinks the heap by one, and
 * sifts the new root down.
 *
 *   O(n log n) in every case, space O(1), not stable
 *
 * Build & run: g++ -std=c++17 -O2 heap_sort.cpp -o heap_sort && ./heap_sort
 */
#include <cstddef>
#include <iostream>
#include <utility>
#include <vector>

template <typename T>
void siftDown(std::vector<T>& a, std::size_t i, std::size_t size) {
    for (;;) {
        std::size_t left = 2 * i + 1, right = left + 1, largest = i;
        if (left < size && a[largest] < a[left]) largest = left;
        if (right < size && a[largest] < a[right]) largest = right;
        if (largest == i) return;
        std::swap(a[i], a[largest]);
        i = largest;
    }
}

template <typename T>
void heapSort(std::vector<T>& a) {
    const std::size_t n = a.size();
    for (std::size_t i = n / 2; i-- > 0;) siftDown(a, i, n);  // build max-heap
    for (std::size_t end = n; end-- > 1;) {
        std::swap(a[0], a[end]);  // move max to its final place
        siftDown(a, 0, end);
    }
}

int main() {
    std::vector<int> data = {38, 27, 43, 3, 9, 82, 10, 3};
    std::cout << "input: ";
    for (int v : data) std::cout << " " << v;
    std::cout << "\\n";
    heapSort(data);
    std::cout << "sorted:";
    for (int v : data) std::cout << " " << v;
    std::cout << "\\n";
}
`,wt=`/**
 * Huffman coding.
 *
 * Builds an optimal prefix-free code: frequent symbols get short codes, rare
 * ones long codes. Start with one leaf per symbol in a min-priority queue
 * keyed by frequency, then repeatedly merge the two lightest trees until one
 * remains. Left edges are 0, right edges are 1.
 *
 * Ties are broken by creation order (leaves sorted by frequency, then
 * symbol), so the output is deterministic.
 *
 *   build O(n log n) for n distinct symbols
 *
 * Build & run: g++ -std=c++17 -O2 huffman.cpp -o huffman && ./huffman
 */
#include <algorithm>
#include <iostream>
#include <map>
#include <memory>
#include <queue>
#include <string>
#include <vector>

struct Node {
    int weight;
    int order;  // tie-breaker: creation order
    char symbol;
    bool leaf;
    std::shared_ptr<Node> left, right;
};
using NodePtr = std::shared_ptr<Node>;

struct Heavier {  // priority_queue is a max-heap, so invert the comparison
    bool operator()(const NodePtr& a, const NodePtr& b) const {
        return a->weight != b->weight ? a->weight > b->weight : a->order > b->order;
    }
};

NodePtr buildTree(const std::string& text) {
    std::map<char, int> freq;
    for (char ch : text) ++freq[ch];
    std::vector<std::pair<char, int>> leaves(freq.begin(), freq.end());
    std::stable_sort(leaves.begin(), leaves.end(),
                     [](const auto& a, const auto& b) { return a.second < b.second; });
    std::priority_queue<NodePtr, std::vector<NodePtr>, Heavier> pq;
    int order = 0;
    for (auto& [sym, w] : leaves) pq.push(std::make_shared<Node>(Node{w, order++, sym, true, nullptr, nullptr}));
    if (pq.empty()) return nullptr;
    while (pq.size() > 1) {
        NodePtr a = pq.top();
        pq.pop();
        NodePtr b = pq.top();
        pq.pop();
        pq.push(std::make_shared<Node>(Node{a->weight + b->weight, order++, 0, false, a, b}));
    }
    return pq.top();
}

void walk(const NodePtr& node, const std::string& prefix, std::map<char, std::string>& codes) {
    if (node->leaf) {
        codes[node->symbol] = prefix;
        return;
    }
    walk(node->left, prefix + "0", codes);
    walk(node->right, prefix + "1", codes);
}

std::map<char, std::string> buildCodes(const NodePtr& root) {
    std::map<char, std::string> codes;
    if (!root) return codes;
    if (root->leaf) codes[root->symbol] = "0";  // only one distinct symbol
    else walk(root, "", codes);
    return codes;
}

std::string encode(const std::string& text, const std::map<char, std::string>& codes) {
    std::string bits;
    for (char ch : text) bits += codes.at(ch);
    return bits;
}

std::string decode(const std::string& bits, const NodePtr& root) {
    if (root->leaf) return std::string(bits.size(), root->symbol);
    std::string out;
    Node* node = root.get();
    for (char bit : bits) {
        node = (bit == '0' ? node->left : node->right).get();
        if (node->leaf) {
            out += node->symbol;
            node = root.get();
        }
    }
    return out;
}

int main() {
    const std::string text = "abracadabra";
    NodePtr root = buildTree(text);
    auto codes = buildCodes(root);
    for (auto& [sym, code] : codes) std::cout << sym << ": " << code << "\\n";  // std::map is sorted
    std::string bits = encode(text, codes);
    std::cout << "encoded: " << bits << "\\n";
    std::cout << "bits: " << bits.size() << " (vs " << text.size() * 8 << " as ASCII)\\n";
    std::cout << "decoded: " << decode(bits, root) << "\\n";
}
`,xt=`/**
 * Insertion sort.
 *
 * Builds a sorted prefix one element at a time: take the next element and
 * shift larger elements right until it fits. Like sorting a hand of cards.
 *
 *   best O(n) (already sorted), average/worst O(n^2), space O(1), stable
 *
 * Build & run: g++ -std=c++17 -O2 insertion_sort.cpp -o insertion_sort && ./insertion_sort
 */
#include <cstddef>
#include <iostream>
#include <vector>

template <typename T>
void insertionSort(std::vector<T>& a) {
    for (std::size_t i = 1; i < a.size(); ++i) {
        T key = a[i];
        std::size_t j = i;
        while (j > 0 && key < a[j - 1]) {
            a[j] = a[j - 1];  // shift right
            --j;
        }
        a[j] = key;
    }
}

int main() {
    std::vector<int> data = {38, 27, 43, 3, 9, 82, 10, 3};
    std::cout << "input: ";
    for (int v : data) std::cout << " " << v;
    std::cout << "\\n";
    insertionSort(data);
    std::cout << "sorted:";
    for (int v : data) std::cout << " " << v;
    std::cout << "\\n";
}
`,zt=`/**
 * Singly linked list with head and tail pointers.
 *
 * Each node stores a value and a pointer to the next node. No contiguous
 * memory or resizing, but reaching index i means walking i links.
 *
 *   pushFront / pushBack   O(1)
 *   insertAt / removeAt    O(n)
 *   indexOf                O(n)
 *   reverse                O(n) time, O(1) extra space
 *
 * Build & run: g++ -std=c++17 -O2 linked_list.cpp -o linked_list && ./linked_list
 */
#include <cstddef>
#include <iostream>
#include <stdexcept>

template <typename T>
class LinkedList {
    struct Node {
        T value;
        Node* next;
    };

public:
    LinkedList() = default;
    ~LinkedList() {
        while (head_) {
            Node* next = head_->next;
            delete head_;
            head_ = next;
        }
    }
    LinkedList(const LinkedList&) = delete;
    LinkedList& operator=(const LinkedList&) = delete;

    std::size_t size() const { return size_; }

    void pushFront(const T& value) {
        head_ = new Node{value, head_};
        if (!tail_) tail_ = head_;
        ++size_;
    }

    void pushBack(const T& value) {
        Node* node = new Node{value, nullptr};
        if (!tail_) {
            head_ = tail_ = node;
        } else {
            tail_->next = node;
            tail_ = node;
        }
        ++size_;
    }

    void insertAt(std::size_t index, const T& value) {
        if (index > size_) throw std::out_of_range("index out of range");
        if (index == 0) return pushFront(value);
        if (index == size_) return pushBack(value);
        Node* prev = head_;
        for (std::size_t i = 0; i + 1 < index; ++i) prev = prev->next;
        prev->next = new Node{value, prev->next};
        ++size_;
    }

    T removeAt(std::size_t index) {
        if (index >= size_) throw std::out_of_range("index out of range");
        Node* node;
        if (index == 0) {
            node = head_;
            head_ = node->next;
            if (!head_) tail_ = nullptr;
        } else {
            Node* prev = head_;
            for (std::size_t i = 0; i + 1 < index; ++i) prev = prev->next;
            node = prev->next;
            prev->next = node->next;
            if (node == tail_) tail_ = prev;
        }
        T value = node->value;
        delete node;
        --size_;
        return value;
    }

    // Remove the first node holding \`value\`.
    bool remove(const T& value) {
        long i = indexOf(value);
        if (i < 0) return false;
        removeAt(static_cast<std::size_t>(i));
        return true;
    }

    long indexOf(const T& value) const {
        long i = 0;
        for (Node* n = head_; n; n = n->next, ++i)
            if (n->value == value) return i;
        return -1;
    }

    void reverse() {
        Node* prev = nullptr;
        Node* curr = head_;
        tail_ = head_;
        while (curr) {
            Node* next = curr->next;
            curr->next = prev;  // flip the pointer
            prev = curr;
            curr = next;
        }
        head_ = prev;
    }

    template <typename F>
    void forEach(F f) const {
        for (Node* n = head_; n; n = n->next) f(n->value);
    }

private:
    Node* head_ = nullptr;
    Node* tail_ = nullptr;
    std::size_t size_ = 0;
};

template <typename T>
void print(const char* label, const LinkedList<T>& list) {
    std::cout << label << ":";
    list.forEach([](const T& v) { std::cout << " " << v; });
    std::cout << "\\n";
}

int main() {
    LinkedList<int> list;
    for (int v : {1, 2, 3}) list.pushBack(v);
    list.pushFront(0);
    list.insertAt(2, 9);
    print("list", list);
    std::cout << "removeAt(0): " << list.removeAt(0) << "\\n";
    std::cout << std::boolalpha << "remove(2): " << list.remove(2) << "\\n";
    std::cout << "indexOf(9): " << list.indexOf(9) << "\\n";
    list.reverse();
    print("reversed", list);
}
`,Rt=`/**
 * Merge sort (top-down).
 *
 * Divide and conquer: split in half, sort each half recursively, then merge
 * the two sorted halves by repeatedly taking the smaller front element.
 *
 *   O(n log n) in every case, space O(n), stable
 *
 * Build & run: g++ -std=c++17 -O2 merge_sort.cpp -o merge_sort && ./merge_sort
 */
#include <iostream>
#include <vector>

template <typename T>
void mergeSortRange(std::vector<T>& a, std::vector<T>& aux, int lo, int hi) {
    if (hi <= lo) return;
    int mid = lo + (hi - lo) / 2;
    mergeSortRange(a, aux, lo, mid);
    mergeSortRange(a, aux, mid + 1, hi);
    for (int k = lo; k <= hi; ++k) aux[k] = a[k];
    int i = lo, j = mid + 1;
    for (int k = lo; k <= hi; ++k) {
        if (i > mid) a[k] = aux[j++];
        else if (j > hi) a[k] = aux[i++];
        else if (aux[j] < aux[i]) a[k] = aux[j++];
        else a[k] = aux[i++];  // <= keeps equal elements in order (stable)
    }
}

template <typename T>
void mergeSort(std::vector<T>& a) {
    std::vector<T> aux(a.size());  // one scratch buffer, reused by every merge
    mergeSortRange(a, aux, 0, (int)a.size() - 1);
}

int main() {
    std::vector<int> data = {38, 27, 43, 3, 9, 82, 10, 3};
    std::cout << "input: ";
    for (int v : data) std::cout << " " << v;
    std::cout << "\\n";
    mergeSort(data);
    std::cout << "sorted:";
    for (int v : data) std::cout << " " << v;
    std::cout << "\\n";
}
`,St=`/**
 * Queue: first in, first out (FIFO), backed by a circular buffer.
 *
 * Items join at the rear and leave from the front. Front and rear indices
 * wrap around instead of shifting elements, so both ends are O(1).
 *
 *   enqueue / dequeue / peek   O(1) amortized
 *
 * Build & run: g++ -std=c++17 -O2 queue.cpp -o queue && ./queue
 */
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <vector>

template <typename T>
class Queue {
public:
    explicit Queue(std::size_t capacity = 4) : data_(capacity) {}

    std::size_t size() const { return size_; }
    bool isEmpty() const { return size_ == 0; }

    void enqueue(const T& value) {
        if (size_ == data_.size()) grow();
        data_[(front_ + size_) % data_.size()] = value;
        ++size_;
    }

    T dequeue() {
        if (size_ == 0) throw std::out_of_range("dequeue from empty queue");
        T value = data_[front_];
        front_ = (front_ + 1) % data_.size();
        --size_;
        return value;
    }

    const T& peek() const {
        if (size_ == 0) throw std::out_of_range("peek at empty queue");
        return data_[front_];
    }

private:
    std::vector<T> data_;  // fixed-size storage, grown manually
    std::size_t front_ = 0;
    std::size_t size_ = 0;

    void grow() {
        std::vector<T> next(data_.size() * 2);
        for (std::size_t i = 0; i < size_; ++i) next[i] = data_[(front_ + i) % data_.size()];
        data_.swap(next);
        front_ = 0;
    }
};

int main() {
    Queue<int> q;
    for (int v = 1; v <= 5; ++v) q.enqueue(v);
    std::cout << "peek: " << q.peek() << "\\n";
    std::cout << "dequeue: " << q.dequeue() << "\\n";
    std::cout << "dequeue: " << q.dequeue() << "\\n";
    q.enqueue(6);
    q.enqueue(7);
    std::cout << "size: " << q.size() << "\\n";
    std::cout << "drain:";
    while (!q.isEmpty()) std::cout << " " << q.dequeue();
    std::cout << "\\n";
}
`,Ot=`/**
 * Quick sort (Lomuto partition, median-of-three pivot).
 *
 * Pick a pivot, partition so smaller values go left and larger go right, then
 * recurse on each side. The pivot lands in its final position after each
 * pass. Median-of-three avoids the O(n^2) worst case on already-sorted input.
 *
 *   average O(n log n), worst O(n^2), space O(log n), not stable
 *
 * Build & run: g++ -std=c++17 -O2 quick_sort.cpp -o quick_sort && ./quick_sort
 */
#include <iostream>
#include <utility>
#include <vector>

template <typename T>
int partition(std::vector<T>& a, int lo, int hi) {
    int mid = lo + (hi - lo) / 2;
    // order a[lo], a[mid], a[hi]; then use the median as the pivot
    if (a[mid] < a[lo]) std::swap(a[mid], a[lo]);
    if (a[hi] < a[lo]) std::swap(a[hi], a[lo]);
    if (a[mid] < a[hi]) std::swap(a[mid], a[hi]);
    T pivot = a[hi];
    int i = lo;
    for (int j = lo; j < hi; ++j)
        if (a[j] < pivot) std::swap(a[i++], a[j]);
    std::swap(a[i], a[hi]);
    return i;
}

template <typename T>
void quickSortRange(std::vector<T>& a, int lo, int hi) {
    while (lo < hi) {
        int p = partition(a, lo, hi);
        // recurse into the smaller side to keep stack depth O(log n)
        if (p - lo < hi - p) {
            quickSortRange(a, lo, p - 1);
            lo = p + 1;
        } else {
            quickSortRange(a, p + 1, hi);
            hi = p - 1;
        }
    }
}

template <typename T>
void quickSort(std::vector<T>& a) {
    quickSortRange(a, 0, (int)a.size() - 1);
}

int main() {
    std::vector<int> data = {38, 27, 43, 3, 9, 82, 10, 3};
    std::cout << "input: ";
    for (int v : data) std::cout << " " << v;
    std::cout << "\\n";
    quickSort(data);
    std::cout << "sorted:";
    for (int v : data) std::cout << " " << v;
    std::cout << "\\n";
}
`,Lt=`/**
 * Red-black tree (CLRS algorithm, with a shared NIL sentinel).
 *
 * A self-balancing binary search tree. Rules:
 *   1. Every node is red or black.     2. The root is black.
 *   3. A red node has no red children. 4. Every root-to-leaf path has the same
 *                                         number of black nodes (black-height).
 * Recoloring and rotations after insert/delete keep height <= 2 log2(n + 1).
 *
 *   search / insert / delete   O(log n)
 *
 * Build & run: g++ -std=c++17 -O2 red_black_tree.cpp -o red_black_tree && ./red_black_tree
 */
#include <iostream>
#include <vector>

class RedBlackTree {
    enum Color { RED, BLACK };
    struct Node {
        int key;
        Color color;
        Node *left, *right, *parent;
    };

public:
    RedBlackTree() {
        nil_ = new Node{0, BLACK, nullptr, nullptr, nullptr};
        nil_->left = nil_->right = nil_->parent = nil_;
        root_ = nil_;
    }
    ~RedBlackTree() {
        destroy(root_);
        delete nil_;
    }
    RedBlackTree(const RedBlackTree&) = delete;
    RedBlackTree& operator=(const RedBlackTree&) = delete;

    int rootKey() const { return root_->key; }

    bool contains(int key) const {
        Node* n = root_;
        while (n != nil_) {
            if (key == n->key) return true;
            n = key < n->key ? n->left : n->right;
        }
        return false;
    }

    void insert(int key) {
        Node* parent = nil_;
        Node* n = root_;
        while (n != nil_) {
            parent = n;
            if (key == n->key) return;  // no duplicates
            n = key < n->key ? n->left : n->right;
        }
        Node* z = new Node{key, RED, nil_, nil_, parent};
        if (parent == nil_) root_ = z;
        else if (key < parent->key) parent->left = z;
        else parent->right = z;
        insertFixup(z);
    }

    bool erase(int key) {
        Node* z = root_;
        while (z != nil_ && z->key != key) z = key < z->key ? z->left : z->right;
        if (z == nil_) return false;
        Node* y = z;
        Color yColor = y->color;
        Node* x;
        if (z->left == nil_) {
            x = z->right;
            transplant(z, z->right);
        } else if (z->right == nil_) {
            x = z->left;
            transplant(z, z->left);
        } else {
            y = minimum(z->right);  // in-order successor
            yColor = y->color;
            x = y->right;
            if (y->parent == z) {
                x->parent = y;
            } else {
                transplant(y, y->right);
                y->right = z->right;
                y->right->parent = y;
            }
            transplant(z, y);
            y->left = z->left;
            y->left->parent = y;
            y->color = z->color;
        }
        delete z;
        if (yColor == BLACK) deleteFixup(x);
        return true;
    }

    std::vector<int> inOrder() const {
        std::vector<int> out;
        walk(root_, out);
        return out;
    }

    // Black-height, or -1 if any red-black rule is broken.
    int blackHeight() const { return root_->color == BLACK ? check(root_) : -1; }

private:
    Node* nil_;
    Node* root_;

    void leftRotate(Node* x) {
        Node* y = x->right;
        x->right = y->left;
        if (y->left != nil_) y->left->parent = x;
        y->parent = x->parent;
        if (x->parent == nil_) root_ = y;
        else if (x == x->parent->left) x->parent->left = y;
        else x->parent->right = y;
        y->left = x;
        x->parent = y;
    }

    void rightRotate(Node* x) {
        Node* y = x->left;
        x->left = y->right;
        if (y->right != nil_) y->right->parent = x;
        y->parent = x->parent;
        if (x->parent == nil_) root_ = y;
        else if (x == x->parent->right) x->parent->right = y;
        else x->parent->left = y;
        y->right = x;
        x->parent = y;
    }

    void insertFixup(Node* z) {
        while (z->parent->color == RED) {
            Node* g = z->parent->parent;
            if (z->parent == g->left) {
                Node* uncle = g->right;
                if (uncle->color == RED) {  // case 1: recolor
                    z->parent->color = uncle->color = BLACK;
                    g->color = RED;
                    z = g;
                } else {
                    if (z == z->parent->right) {  // case 2: inner child
                        z = z->parent;
                        leftRotate(z);
                    }
                    z->parent->color = BLACK;  // case 3: outer child
                    g->color = RED;
                    rightRotate(g);
                }
            } else {  // mirror image
                Node* uncle = g->left;
                if (uncle->color == RED) {
                    z->parent->color = uncle->color = BLACK;
                    g->color = RED;
                    z = g;
                } else {
                    if (z == z->parent->left) {
                        z = z->parent;
                        rightRotate(z);
                    }
                    z->parent->color = BLACK;
                    g->color = RED;
                    leftRotate(g);
                }
            }
        }
        root_->color = BLACK;
    }

    void transplant(Node* u, Node* v) {
        if (u->parent == nil_) root_ = v;
        else if (u == u->parent->left) u->parent->left = v;
        else u->parent->right = v;
        v->parent = u->parent;
    }

    Node* minimum(Node* n) const {
        while (n->left != nil_) n = n->left;
        return n;
    }

    void deleteFixup(Node* x) {
        while (x != root_ && x->color == BLACK) {
            if (x == x->parent->left) {
                Node* w = x->parent->right;
                if (w->color == RED) {  // case 1
                    w->color = BLACK;
                    x->parent->color = RED;
                    leftRotate(x->parent);
                    w = x->parent->right;
                }
                if (w->left->color == BLACK && w->right->color == BLACK) {  // case 2
                    w->color = RED;
                    x = x->parent;
                } else {
                    if (w->right->color == BLACK) {  // case 3
                        w->left->color = BLACK;
                        w->color = RED;
                        rightRotate(w);
                        w = x->parent->right;
                    }
                    w->color = x->parent->color;  // case 4
                    x->parent->color = BLACK;
                    w->right->color = BLACK;
                    leftRotate(x->parent);
                    x = root_;
                }
            } else {  // mirror image
                Node* w = x->parent->left;
                if (w->color == RED) {
                    w->color = BLACK;
                    x->parent->color = RED;
                    rightRotate(x->parent);
                    w = x->parent->left;
                }
                if (w->right->color == BLACK && w->left->color == BLACK) {
                    w->color = RED;
                    x = x->parent;
                } else {
                    if (w->left->color == BLACK) {
                        w->right->color = BLACK;
                        w->color = RED;
                        leftRotate(w);
                        w = x->parent->left;
                    }
                    w->color = x->parent->color;
                    x->parent->color = BLACK;
                    w->left->color = BLACK;
                    rightRotate(x->parent);
                    x = root_;
                }
            }
        }
        x->color = BLACK;
    }

    void walk(Node* n, std::vector<int>& out) const {
        if (n == nil_) return;
        walk(n->left, out);
        out.push_back(n->key);
        walk(n->right, out);
    }

    int check(Node* n) const {
        if (n == nil_) return 0;
        if (n->color == RED && (n->left->color == RED || n->right->color == RED)) return -1;
        int lh = check(n->left), rh = check(n->right);
        if (lh == -1 || rh == -1 || lh != rh) return -1;
        return lh + (n->color == BLACK ? 1 : 0);
    }

    void destroy(Node* n) {
        if (n == nil_) return;
        destroy(n->left);
        destroy(n->right);
        delete n;
    }
};

void print(const char* label, const std::vector<int>& v) {
    std::cout << label << ":";
    for (int x : v) std::cout << " " << x;
    std::cout << "\\n";
}

int main() {
    RedBlackTree t;
    for (int k = 1; k <= 10; ++k) t.insert(k);
    print("in-order", t.inOrder());
    std::cout << "root: " << t.rootKey() << " black-height: " << t.blackHeight() << "\\n";
    for (int k : {4, 1, 7}) t.erase(k);
    print("after deleting 4 1 7", t.inOrder());
    std::cout << "root: " << t.rootKey() << " black-height: " << t.blackHeight() << "\\n";
    std::cout << std::boolalpha << "contains(5): " << t.contains(5) << " contains(7): " << t.contains(7) << "\\n";
}
`,Nt=`/**
 * Stack: last in, first out (LIFO), backed by a growable array.
 *
 *   push / pop / peek   O(1) amortized
 *
 * Build & run: g++ -std=c++17 -O2 stack.cpp -o stack && ./stack
 */
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <vector>

template <typename T>
class Stack {
public:
    void push(const T& value) { items_.push_back(value); }

    T pop() {
        if (items_.empty()) throw std::out_of_range("pop from empty stack (underflow)");
        T value = items_.back();
        items_.pop_back();
        return value;
    }

    const T& peek() const {
        if (items_.empty()) throw std::out_of_range("peek at empty stack");
        return items_.back();
    }

    bool isEmpty() const { return items_.empty(); }
    std::size_t size() const { return items_.size(); }

private:
    std::vector<T> items_;
};

int main() {
    Stack<int> s;
    for (int v : {10, 20, 30}) s.push(v);
    std::cout << "peek: " << s.peek() << "\\n";
    std::cout << "pop: " << s.pop() << "\\n";
    std::cout << "pop: " << s.pop() << "\\n";
    std::cout << "size: " << s.size() << "\\n";
    std::cout << "pop: " << s.pop() << "\\n";
    std::cout << std::boolalpha << "isEmpty: " << s.isEmpty() << "\\n";
}
`,qt=`// A* search on a weighted grid.
//
// Like Dijkstra, but ranks cells by f = g + h, where g is the cost so far and
// h is the Manhattan distance to the goal. The heuristic never overestimates,
// so A* still finds the cheapest path while exploring far fewer cells.
//
//	time O((V + E) log V) worst case, usually much less
//
// Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
// Run: go run a_star.go
package main

import (
	"fmt"
	"strings"
)

var grid = []string{
	"S...#....",
	".##.#.##.",
	".#..~..#.",
	".#.##~.#.",
	"...#..~.E",
}

var dirs = [4][2]int{{-1, 0}, {0, 1}, {1, 0}, {0, -1}} // up, right, down, left

type cell struct{ r, c int }

func find(g []string, ch byte) cell {
	for r, row := range g {
		if c := strings.IndexByte(row, ch); c != -1 {
			return cell{r, c}
		}
	}
	panic(string(ch) + " not in grid")
}

func inBounds(g []string, r, c int) bool {
	return r >= 0 && r < len(g) && c >= 0 && c < len(g[0]) && g[r][c] != '#'
}

func buildPath(prev map[cell]cell, start, goal cell) []cell {
	path := []cell{goal}
	for c := goal; c != start; {
		c = prev[c]
		path = append([]cell{c}, path...)
	}
	return path
}

func draw(g []string, path []cell, marks string) {
	on := map[cell]bool{}
	for _, c := range path {
		on[c] = true
	}
	for r, row := range g {
		b := []byte(row)
		for c := range b {
			if on[cell{r, c}] && strings.IndexByte(marks, b[c]) != -1 {
				b[c] = '*'
			}
		}
		fmt.Println(string(b))
	}
}

// pq is a minimal binary min-heap ordered by lexicographic comparison of int tuples.
type pq [][]int

func less(a, b []int) bool {
	for i := range a {
		if a[i] != b[i] {
			return a[i] < b[i]
		}
	}
	return false
}

func (h *pq) push(x []int) {
	d := append(*h, x)
	for i := len(d) - 1; i > 0; {
		p := (i - 1) / 2
		if !less(d[i], d[p]) {
			break
		}
		d[i], d[p] = d[p], d[i]
		i = p
	}
	*h = d
}

func (h *pq) pop() []int {
	d := *h
	top := d[0]
	last := len(d) - 1
	d[0] = d[last]
	d = d[:last]
	for i := 0; ; {
		l, r, m := 2*i+1, 2*i+2, i
		if l < len(d) && less(d[l], d[m]) {
			m = l
		}
		if r < len(d) && less(d[r], d[m]) {
			m = r
		}
		if m == i {
			break
		}
		d[i], d[m] = d[m], d[i]
		i = m
	}
	*h = d
	return top
}

func cost(ch byte) int {
	if ch == '~' {
		return 5
	}
	return 1
}

func abs(x int) int {
	if x < 0 {
		return -x
	}
	return x
}

// aStar returns the cheapest cost (-1 if unreachable) and the path.
func aStar(g []string, start, goal cell) (int, []cell) {
	h := func(c cell) int { return abs(c.r-goal.r) + abs(c.c-goal.c) }
	gCost := map[cell]int{start: 0}
	prev := map[cell]cell{}
	closed := map[cell]bool{}
	open := &pq{}
	open.push([]int{h(start), 0, start.r, start.c}) // (f, g, row, col)
	for len(*open) > 0 {
		top := open.pop()
		cg, cur := top[1], cell{top[2], top[3]}
		if closed[cur] {
			continue
		}
		closed[cur] = true
		if cur == goal {
			break
		}
		for _, dir := range dirs {
			next := cell{cur.r + dir[0], cur.c + dir[1]}
			if !inBounds(g, next.r, next.c) {
				continue
			}
			ng := cg + cost(g[next.r][next.c])
			if old, ok := gCost[next]; !ok || ng < old {
				gCost[next] = ng
				prev[next] = cur
				open.push([]int{ng + h(next), ng, next.r, next.c})
			}
		}
	}
	if !closed[goal] {
		return -1, nil
	}
	return gCost[goal], buildPath(prev, start, goal)
}

func main() {
	c, path := aStar(grid, find(grid, 'S'), find(grid, 'E'))
	fmt.Printf("cost: %d\\n", c)
	draw(grid, path, ".~")
}
`,Ct=`// Breadth-first search on a grid.
//
// Explores outward in rings from the start using a FIFO queue, so the first
// time it reaches the goal it has found a path with the fewest steps.
// Ignores weights.
//
//	time O(V + E), space O(V)
//
// Grid legend: S start, E end, # wall, ~ heavy cell (BFS treats it as normal).
// Run: go run bfs.go
package main

import (
	"fmt"
	"strings"
)

var grid = []string{
	"S...#....",
	".##.#.##.",
	".#..~..#.",
	".#.##~.#.",
	"...#..~.E",
}

var dirs = [4][2]int{{-1, 0}, {0, 1}, {1, 0}, {0, -1}} // up, right, down, left

type cell struct{ r, c int }

func find(g []string, ch byte) cell {
	for r, row := range g {
		if c := strings.IndexByte(row, ch); c != -1 {
			return cell{r, c}
		}
	}
	panic(string(ch) + " not in grid")
}

func inBounds(g []string, r, c int) bool {
	return r >= 0 && r < len(g) && c >= 0 && c < len(g[0]) && g[r][c] != '#'
}

func buildPath(prev map[cell]cell, start, goal cell) []cell {
	path := []cell{goal}
	for c := goal; c != start; {
		c = prev[c]
		path = append([]cell{c}, path...)
	}
	return path
}

func draw(g []string, path []cell, marks string) {
	on := map[cell]bool{}
	for _, c := range path {
		on[c] = true
	}
	for r, row := range g {
		b := []byte(row)
		for c := range b {
			if on[cell{r, c}] && strings.IndexByte(marks, b[c]) != -1 {
				b[c] = '*'
			}
		}
		fmt.Println(string(b))
	}
}

// bfs returns the shortest path from start to goal, or nil if unreachable.
func bfs(g []string, start, goal cell) []cell {
	prev := map[cell]cell{start: start}
	queue := []cell{start}
	for head := 0; head < len(queue); head++ {
		cur := queue[head]
		if cur == goal {
			break
		}
		for _, d := range dirs {
			next := cell{cur.r + d[0], cur.c + d[1]}
			if _, seen := prev[next]; !seen && inBounds(g, next.r, next.c) {
				prev[next] = cur
				queue = append(queue, next)
			}
		}
	}
	if _, ok := prev[goal]; !ok {
		return nil
	}
	return buildPath(prev, start, goal)
}

func main() {
	path := bfs(grid, find(grid, 'S'), find(grid, 'E'))
	fmt.Printf("steps: %d\\n", len(path)-1)
	draw(grid, path, ".")
}
`,Tt=`// Binary min-heap stored in a slice.
//
// A complete binary tree where every parent is <= its children, so the
// smallest value is always at index 0. Children of i are 2i+1 and 2i+2;
// the parent is (i-1)/2. Pass a different less func for other orderings.
//
//	Peek            O(1)
//	Push / Pop      O(log n)
//	heapify (build) O(n)
//
// (Go's standard library also has container/heap; this shows how it works.)
//
// Run: go run binary_heap.go
package main

import (
	"cmp"
	"fmt"
	"strings"
)

type MinHeap[T any] struct {
	data []T
	less func(a, b T) bool
}

// NewMinHeap builds a heap from values in O(n) (Floyd's bottom-up method).
func NewMinHeap[T any](values []T, less func(a, b T) bool) *MinHeap[T] {
	h := &MinHeap[T]{data: append([]T(nil), values...), less: less}
	for i := len(h.data)/2 - 1; i >= 0; i-- {
		h.siftDown(i)
	}
	return h
}

func (h *MinHeap[T]) Len() int { return len(h.data) }

func (h *MinHeap[T]) Peek() T {
	if len(h.data) == 0 {
		panic("peek at empty heap")
	}
	return h.data[0]
}

func (h *MinHeap[T]) Push(v T) {
	h.data = append(h.data, v)
	h.siftUp(len(h.data) - 1)
}

func (h *MinHeap[T]) Pop() T {
	if len(h.data) == 0 {
		panic("pop from empty heap")
	}
	top := h.data[0]
	last := len(h.data) - 1
	h.data[0] = h.data[last] // move last element to the root...
	h.data = h.data[:last]
	if len(h.data) > 0 {
		h.siftDown(0) // ...and let it sink
	}
	return top
}

func (h *MinHeap[T]) siftUp(i int) {
	for i > 0 {
		parent := (i - 1) / 2
		if !h.less(h.data[i], h.data[parent]) {
			break
		}
		h.data[i], h.data[parent] = h.data[parent], h.data[i]
		i = parent
	}
}

func (h *MinHeap[T]) siftDown(i int) {
	n := len(h.data)
	for {
		left, right, smallest := 2*i+1, 2*i+2, i
		if left < n && h.less(h.data[left], h.data[smallest]) {
			smallest = left
		}
		if right < n && h.less(h.data[right], h.data[smallest]) {
			smallest = right
		}
		if smallest == i {
			return
		}
		h.data[i], h.data[smallest] = h.data[smallest], h.data[i]
		i = smallest
	}
}

func join(xs []int) string {
	parts := make([]string, len(xs))
	for i, x := range xs {
		parts[i] = fmt.Sprint(x)
	}
	return strings.Join(parts, " ")
}

func main() {
	h := NewMinHeap[int](nil, cmp.Less[int])
	for _, v := range []int{5, 3, 8, 1, 9, 2} {
		h.Push(v)
	}
	fmt.Printf("peek: %d\\n", h.Peek())
	out := []int{}
	for h.Len() > 0 {
		out = append(out, h.Pop())
	}
	fmt.Println("extracted:", join(out))
	built := NewMinHeap([]int{9, 4, 7, 1, 8, 2}, cmp.Less[int])
	fmt.Println("heapify:", join(built.data))
}
`,jt=`// Bubble sort.
//
// Repeatedly walks the slice swapping adjacent out-of-order pairs. After each
// pass the largest remaining value has "bubbled" to the end. Stops early if a
// pass makes no swaps.
//
//	best O(n) (already sorted), average/worst O(n^2), space O(1), stable
//
// Run: go run bubble_sort.go
package main

import (
	"cmp"
	"fmt"
	"strings"
)

func bubbleSort[T cmp.Ordered](a []T) {
	n := len(a)
	for i := 0; i < n-1; i++ {
		swapped := false
		for j := 0; j < n-1-i; j++ {
			if a[j] > a[j+1] {
				a[j], a[j+1] = a[j+1], a[j]
				swapped = true
			}
		}
		if !swapped {
			break
		}
	}
}

func join(xs []int) string {
	parts := make([]string, len(xs))
	for i, x := range xs {
		parts[i] = fmt.Sprint(x)
	}
	return strings.Join(parts, " ")
}

func main() {
	data := []int{38, 27, 43, 3, 9, 82, 10, 3}
	fmt.Println("input: ", join(data))
	bubbleSort(data)
	fmt.Println("sorted:", join(data))
}
`,At=`// Circular array (ring buffer) used as a double-ended queue.
//
// A fixed block of memory whose end wraps around to its start. head marks the
// front and every position is computed modulo the capacity, so adding or
// removing at either end never shifts elements. Grows x2 when full.
//
//	PushFront / PopFront   O(1)
//	PushBack / PopBack     O(1)
//	Get(i)                 O(1)   physical index = (head + i) % capacity
//
// Run: go run circular_array.go
package main

import (
	"fmt"
	"strings"
)

type CircularArray[T any] struct {
	data []T
	head int
	size int
}

func NewCircularArray[T any](capacity int) *CircularArray[T] {
	return &CircularArray[T]{data: make([]T, capacity)}
}

func (c *CircularArray[T]) Len() int      { return c.size }
func (c *CircularArray[T]) Capacity() int { return len(c.data) }

func (c *CircularArray[T]) grow() {
	next := make([]T, len(c.data)*2)
	for i := 0; i < c.size; i++ { // unroll into logical order
		next[i] = c.data[(c.head+i)%len(c.data)]
	}
	c.data = next
	c.head = 0
}

func (c *CircularArray[T]) PushBack(v T) {
	if c.size == len(c.data) {
		c.grow()
	}
	c.data[(c.head+c.size)%len(c.data)] = v
	c.size++
}

func (c *CircularArray[T]) PushFront(v T) {
	if c.size == len(c.data) {
		c.grow()
	}
	c.head = (c.head - 1 + len(c.data)) % len(c.data)
	c.data[c.head] = v
	c.size++
}

func (c *CircularArray[T]) PopFront() T {
	if c.size == 0 {
		panic("pop from empty buffer")
	}
	v := c.data[c.head]
	var zero T
	c.data[c.head] = zero
	c.head = (c.head + 1) % len(c.data)
	c.size--
	return v
}

func (c *CircularArray[T]) PopBack() T {
	if c.size == 0 {
		panic("pop from empty buffer")
	}
	idx := (c.head + c.size - 1) % len(c.data)
	v := c.data[idx]
	var zero T
	c.data[idx] = zero
	c.size--
	return v
}

func (c *CircularArray[T]) Get(i int) T {
	if i < 0 || i >= c.size {
		panic(fmt.Sprintf("index %d out of range", i))
	}
	return c.data[(c.head+i)%len(c.data)]
}

func main() {
	ring := NewCircularArray[int](4)
	for _, v := range []int{1, 2, 3} {
		ring.PushBack(v)
	}
	ring.PushFront(0)
	ring.PushBack(4) // full -> grows to 8
	parts := []string{}
	for i := 0; i < ring.Len(); i++ {
		parts = append(parts, fmt.Sprint(ring.Get(i)))
	}
	fmt.Println("contents:", strings.Join(parts, " "))
	fmt.Printf("capacity: %d\\n", ring.Capacity())
	fmt.Printf("popFront: %d\\n", ring.PopFront())
	fmt.Printf("popBack: %d\\n", ring.PopBack())
	fmt.Printf("get(1): %d\\n", ring.Get(1))
	fmt.Printf("size: %d\\n", ring.Len())
}
`,Bt=`// Circular singly linked list, tracked by a single tail pointer.
//
// The last node points back to the first instead of to nil, so head is just
// tail.next and both ends are reachable in O(1).
//
//	InsertFront / InsertBack   O(1)
//	DeleteFront                O(1)
//	DeleteBack                 O(n)  (must find the node before tail)
//	Rotate                     O(1)
//
// Includes the Josephus problem: n people in a circle, every k-th eliminated.
//
// Run: go run circular_linked_list.go
package main

import (
	"fmt"
	"strings"
)

type cnode[T any] struct {
	value T
	next  *cnode[T]
}

type CircularLinkedList[T any] struct {
	tail *cnode[T]
	size int
}

func (c *CircularLinkedList[T]) InsertFront(v T) {
	n := &cnode[T]{value: v}
	if c.tail == nil {
		n.next = n
		c.tail = n
	} else {
		n.next = c.tail.next
		c.tail.next = n
	}
	c.size++
}

func (c *CircularLinkedList[T]) InsertBack(v T) {
	c.InsertFront(v)
	c.tail = c.tail.next // the new front becomes the tail
}

func (c *CircularLinkedList[T]) DeleteFront() T {
	if c.tail == nil {
		panic("delete from empty list")
	}
	head := c.tail.next
	if head == c.tail {
		c.tail = nil
	} else {
		c.tail.next = head.next
	}
	c.size--
	return head.value
}

func (c *CircularLinkedList[T]) DeleteBack() T {
	if c.tail == nil {
		panic("delete from empty list")
	}
	old := c.tail
	if old.next == old {
		c.tail = nil
	} else {
		prev := old.next
		for prev.next != old { // walk around to the node before tail
			prev = prev.next
		}
		prev.next = old.next
		c.tail = prev
	}
	c.size--
	return old.value
}

// Rotate moves the head to the back.
func (c *CircularLinkedList[T]) Rotate() {
	if c.tail != nil {
		c.tail = c.tail.next
	}
}

func (c *CircularLinkedList[T]) String() string {
	if c.tail == nil {
		return ""
	}
	parts := []string{}
	n := c.tail.next
	for { // do ... while (n != head)
		parts = append(parts, fmt.Sprint(n.value))
		n = n.next
		if n == c.tail.next {
			break
		}
	}
	return strings.Join(parts, " ")
}

// Josephus returns the elimination order and survivor for people 1..n, every k-th out.
func Josephus(n, k int) ([]int, int) {
	circle := &CircularLinkedList[int]{}
	for i := 1; i <= n; i++ {
		circle.InsertBack(i)
	}
	order := []int{}
	prev := circle.tail
	for circle.size > 1 {
		for s := 0; s < k-1; s++ {
			prev = prev.next
		}
		victim := prev.next
		prev.next = victim.next // unlink
		if victim == circle.tail {
			circle.tail = prev
		}
		circle.size--
		order = append(order, victim.value)
	}
	return order, circle.tail.value
}

func main() {
	c := &CircularLinkedList[int]{}
	for v := 1; v <= 5; v++ {
		c.InsertBack(v)
	}
	c.InsertFront(0)
	fmt.Println("list:", c)
	c.Rotate()
	fmt.Println("rotated:", c)
	fmt.Printf("deleteFront: %d\\n", c.DeleteFront())
	fmt.Printf("deleteBack: %d\\n", c.DeleteBack())
	fmt.Println("list:", c)
	order, survivor := Josephus(7, 3)
	parts := make([]string, len(order))
	for i, v := range order {
		parts[i] = fmt.Sprint(v)
	}
	fmt.Printf("josephus(7,3) order: %s survivor: %d\\n", strings.Join(parts, " "), survivor)
}
`,Et=`// Depth-first search on a grid (iterative, with an explicit stack).
//
// Dives as deep as possible along one branch before backtracking. It finds
// *a* path, but usually not the shortest one.
//
//	time O(V + E), space O(V)
//
// Grid legend: S start, E end, # wall.
// Run: go run dfs.go
package main

import (
	"fmt"
	"strings"
)

var grid = []string{
	"S...#....",
	".##.#.##.",
	".#..~..#.",
	".#.##~.#.",
	"...#..~.E",
}

var dirs = [4][2]int{{-1, 0}, {0, 1}, {1, 0}, {0, -1}} // up, right, down, left

type cell struct{ r, c int }

func find(g []string, ch byte) cell {
	for r, row := range g {
		if c := strings.IndexByte(row, ch); c != -1 {
			return cell{r, c}
		}
	}
	panic(string(ch) + " not in grid")
}

func inBounds(g []string, r, c int) bool {
	return r >= 0 && r < len(g) && c >= 0 && c < len(g[0]) && g[r][c] != '#'
}

func buildPath(prev map[cell]cell, start, goal cell) []cell {
	path := []cell{goal}
	for c := goal; c != start; {
		c = prev[c]
		path = append([]cell{c}, path...)
	}
	return path
}

func draw(g []string, path []cell, marks string) {
	on := map[cell]bool{}
	for _, c := range path {
		on[c] = true
	}
	for r, row := range g {
		b := []byte(row)
		for c := range b {
			if on[cell{r, c}] && strings.IndexByte(marks, b[c]) != -1 {
				b[c] = '*'
			}
		}
		fmt.Println(string(b))
	}
}

func dfs(g []string, start, goal cell) []cell {
	prev := map[cell]cell{}
	seen := map[cell]bool{}
	stack := []cell{start}
	for len(stack) > 0 {
		cur := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		if seen[cur] {
			continue
		}
		seen[cur] = true
		if cur == goal {
			break
		}
		for d := len(dirs) - 1; d >= 0; d-- { // push in reverse so "up" is explored first
			next := cell{cur.r + dirs[d][0], cur.c + dirs[d][1]}
			if inBounds(g, next.r, next.c) && !seen[next] {
				prev[next] = cur
				stack = append(stack, next)
			}
		}
	}
	if !seen[goal] {
		return nil
	}
	return buildPath(prev, start, goal)
}

func main() {
	path := dfs(grid, find(grid, 'S'), find(grid, 'E'))
	fmt.Printf("found: %t steps: %d\\n", len(path) > 0, len(path)-1)
	draw(grid, path, ".")
}
`,Ft=`// Dijkstra's shortest path on a weighted grid.
//
// Always expands the unvisited cell with the lowest total cost so far
// (min-heap). Finds the cheapest path when all weights are non-negative.
//
//	time O((V + E) log V), space O(V)
//
// Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
// Run: go run dijkstra.go
package main

import (
	"fmt"
	"strings"
)

var grid = []string{
	"S...#....",
	".##.#.##.",
	".#..~..#.",
	".#.##~.#.",
	"...#..~.E",
}

var dirs = [4][2]int{{-1, 0}, {0, 1}, {1, 0}, {0, -1}} // up, right, down, left

type cell struct{ r, c int }

func find(g []string, ch byte) cell {
	for r, row := range g {
		if c := strings.IndexByte(row, ch); c != -1 {
			return cell{r, c}
		}
	}
	panic(string(ch) + " not in grid")
}

func inBounds(g []string, r, c int) bool {
	return r >= 0 && r < len(g) && c >= 0 && c < len(g[0]) && g[r][c] != '#'
}

func buildPath(prev map[cell]cell, start, goal cell) []cell {
	path := []cell{goal}
	for c := goal; c != start; {
		c = prev[c]
		path = append([]cell{c}, path...)
	}
	return path
}

func draw(g []string, path []cell, marks string) {
	on := map[cell]bool{}
	for _, c := range path {
		on[c] = true
	}
	for r, row := range g {
		b := []byte(row)
		for c := range b {
			if on[cell{r, c}] && strings.IndexByte(marks, b[c]) != -1 {
				b[c] = '*'
			}
		}
		fmt.Println(string(b))
	}
}

// pq is a minimal binary min-heap ordered by lexicographic comparison of int tuples.
type pq [][]int

func less(a, b []int) bool {
	for i := range a {
		if a[i] != b[i] {
			return a[i] < b[i]
		}
	}
	return false
}

func (h *pq) push(x []int) {
	d := append(*h, x)
	for i := len(d) - 1; i > 0; {
		p := (i - 1) / 2
		if !less(d[i], d[p]) {
			break
		}
		d[i], d[p] = d[p], d[i]
		i = p
	}
	*h = d
}

func (h *pq) pop() []int {
	d := *h
	top := d[0]
	last := len(d) - 1
	d[0] = d[last]
	d = d[:last]
	for i := 0; ; {
		l, r, m := 2*i+1, 2*i+2, i
		if l < len(d) && less(d[l], d[m]) {
			m = l
		}
		if r < len(d) && less(d[r], d[m]) {
			m = r
		}
		if m == i {
			break
		}
		d[i], d[m] = d[m], d[i]
		i = m
	}
	*h = d
	return top
}

func cost(ch byte) int {
	if ch == '~' {
		return 5
	}
	return 1
}

// dijkstra returns the cheapest cost (-1 if unreachable) and the path.
func dijkstra(g []string, start, goal cell) (int, []cell) {
	dist := map[cell]int{start: 0}
	prev := map[cell]cell{}
	done := map[cell]bool{}
	h := &pq{}
	h.push([]int{0, start.r, start.c}) // (dist, row, col)
	for len(*h) > 0 {
		top := h.pop()
		d, cur := top[0], cell{top[1], top[2]}
		if done[cur] {
			continue // stale queue entry
		}
		done[cur] = true
		if cur == goal {
			break
		}
		for _, dir := range dirs {
			next := cell{cur.r + dir[0], cur.c + dir[1]}
			if !inBounds(g, next.r, next.c) {
				continue
			}
			nd := d + cost(g[next.r][next.c])
			if old, ok := dist[next]; !ok || nd < old {
				dist[next] = nd
				prev[next] = cur
				h.push([]int{nd, next.r, next.c})
			}
		}
	}
	if !done[goal] {
		return -1, nil
	}
	return dist[goal], buildPath(prev, start, goal)
}

func main() {
	c, path := dijkstra(grid, find(grid, 'S'), find(grid, 'E'))
	fmt.Printf("cost: %d\\n", c)
	draw(grid, path, ".~")
}
`,It=`// Dynamic array (like Go slices, Java's ArrayList, C++'s vector).
//
// Elements live in one contiguous block with spare capacity. When it fills up
// we allocate a block twice as big and copy everything over, so Append is
// O(1) amortized. When it drops to 1/4 full we halve the capacity.
//
//	Get / Set        O(1)
//	Append / Pop     O(1) amortized
//	Insert / Remove  O(n)   (elements after i must shift)
//
// Run: go run dynamic_array.go
package main

import (
	"fmt"
	"strings"
)

type DynamicArray[T any] struct {
	data []T // used as fixed-size storage; len(data) is the capacity
	size int
}

func NewDynamicArray[T any](capacity int) *DynamicArray[T] {
	return &DynamicArray[T]{data: make([]T, capacity)}
}

func (a *DynamicArray[T]) Len() int      { return a.size }
func (a *DynamicArray[T]) Capacity() int { return len(a.data) }

func (a *DynamicArray[T]) resize(newCapacity int) {
	next := make([]T, newCapacity)
	for i := 0; i < a.size; i++ { // O(n) copy
		next[i] = a.data[i]
	}
	a.data = next
}

func (a *DynamicArray[T]) check(i int) {
	if i < 0 || i >= a.size {
		panic(fmt.Sprintf("index %d out of range", i))
	}
}

func (a *DynamicArray[T]) Get(i int) T {
	a.check(i)
	return a.data[i]
}

func (a *DynamicArray[T]) Set(i int, v T) {
	a.check(i)
	a.data[i] = v
}

func (a *DynamicArray[T]) Append(v T) {
	if a.size == len(a.data) {
		a.resize(len(a.data) * 2)
	}
	a.data[a.size] = v
	a.size++
}

func (a *DynamicArray[T]) Insert(i int, v T) {
	if i < 0 || i > a.size {
		panic(fmt.Sprintf("index %d out of range", i))
	}
	if a.size == len(a.data) {
		a.resize(len(a.data) * 2)
	}
	for k := a.size; k > i; k-- { // shift right
		a.data[k] = a.data[k-1]
	}
	a.data[i] = v
	a.size++
}

func (a *DynamicArray[T]) Remove(i int) T {
	a.check(i)
	v := a.data[i]
	for k := i; k < a.size-1; k++ { // shift left
		a.data[k] = a.data[k+1]
	}
	a.size--
	var zero T
	a.data[a.size] = zero
	a.maybeShrink()
	return v
}

func (a *DynamicArray[T]) Pop() T {
	if a.size == 0 {
		panic("pop from empty array")
	}
	a.size--
	v := a.data[a.size]
	var zero T
	a.data[a.size] = zero
	a.maybeShrink()
	return v
}

func (a *DynamicArray[T]) maybeShrink() {
	if a.size > 0 && a.size <= len(a.data)/4 && len(a.data) > 4 {
		a.resize(len(a.data) / 2)
	}
}

func main() {
	arr := NewDynamicArray[int](4)
	for i := 0; i < 9; i++ {
		arr.Append(i * i)
	}
	fmt.Printf("size: %d capacity: %d\\n", arr.Len(), arr.Capacity())
	fmt.Printf("get(3): %d\\n", arr.Get(3))
	arr.Insert(0, 100)
	fmt.Printf("remove(4): %d\\n", arr.Remove(4))
	parts := []string{}
	for i := 0; i < arr.Len(); i++ {
		parts = append(parts, fmt.Sprint(arr.Get(i)))
	}
	fmt.Println("contents:", strings.Join(parts, " "))
	for arr.Len() > 2 {
		arr.Pop()
	}
	fmt.Printf("size: %d capacity: %d\\n", arr.Len(), arr.Capacity())
}
`,Dt=`// Heap sort.
//
// Phase 1 rearranges the slice into a max-heap in place (largest at index 0).
// Phase 2 repeatedly swaps the root to the end, shrinks the heap by one, and
// sifts the new root down.
//
//	O(n log n) in every case, space O(1), not stable
//
// Run: go run heap_sort.go
package main

import (
	"cmp"
	"fmt"
	"strings"
)

func siftDown[T cmp.Ordered](a []T, i, size int) {
	for {
		left, right, largest := 2*i+1, 2*i+2, i
		if left < size && a[left] > a[largest] {
			largest = left
		}
		if right < size && a[right] > a[largest] {
			largest = right
		}
		if largest == i {
			return
		}
		a[i], a[largest] = a[largest], a[i]
		i = largest
	}
}

func heapSort[T cmp.Ordered](a []T) {
	n := len(a)
	for i := n/2 - 1; i >= 0; i-- { // build max-heap
		siftDown(a, i, n)
	}
	for end := n - 1; end > 0; end-- {
		a[0], a[end] = a[end], a[0] // move max to its final place
		siftDown(a, 0, end)
	}
}

func join(xs []int) string {
	parts := make([]string, len(xs))
	for i, x := range xs {
		parts[i] = fmt.Sprint(x)
	}
	return strings.Join(parts, " ")
}

func main() {
	data := []int{38, 27, 43, 3, 9, 82, 10, 3}
	fmt.Println("input: ", join(data))
	heapSort(data)
	fmt.Println("sorted:", join(data))
}
`,$t=`// Huffman coding.
//
// Builds an optimal prefix-free code: frequent symbols get short codes, rare
// ones long codes. Start with one leaf per symbol in a min-priority queue
// keyed by frequency, then repeatedly merge the two lightest trees until one
// remains. Left edges are 0, right edges are 1.
//
// Ties are broken by creation order (leaves sorted by frequency, then
// symbol), so the output is deterministic.
//
//	build O(n log n) for n distinct symbols
//
// Run: go run huffman.go
package main

import (
	"container/heap"
	"fmt"
	"sort"
	"strings"
)

type hnode struct {
	weight, order int // order: tie-breaker (creation order)
	symbol        rune
	leaf          bool
	left, right   *hnode
}

// nodeHeap implements container/heap.Interface, ordered by (weight, order).
type nodeHeap []*hnode

func (h nodeHeap) Len() int { return len(h) }
func (h nodeHeap) Less(i, j int) bool {
	if h[i].weight != h[j].weight {
		return h[i].weight < h[j].weight
	}
	return h[i].order < h[j].order
}
func (h nodeHeap) Swap(i, j int) { h[i], h[j] = h[j], h[i] }
func (h *nodeHeap) Push(x any)   { *h = append(*h, x.(*hnode)) }
func (h *nodeHeap) Pop() any {
	old := *h
	n := old[len(old)-1]
	*h = old[:len(old)-1]
	return n
}

func buildTree(text string) *hnode {
	freq := map[rune]int{}
	for _, ch := range text {
		freq[ch]++
	}
	syms := make([]rune, 0, len(freq))
	for ch := range freq {
		syms = append(syms, ch)
	}
	sort.Slice(syms, func(i, j int) bool {
		if freq[syms[i]] != freq[syms[j]] {
			return freq[syms[i]] < freq[syms[j]]
		}
		return syms[i] < syms[j]
	})
	h := &nodeHeap{}
	order := 0
	for _, ch := range syms {
		heap.Push(h, &hnode{weight: freq[ch], order: order, symbol: ch, leaf: true})
		order++
	}
	if h.Len() == 0 {
		return nil
	}
	for h.Len() > 1 {
		a := heap.Pop(h).(*hnode)
		b := heap.Pop(h).(*hnode)
		heap.Push(h, &hnode{weight: a.weight + b.weight, order: order, left: a, right: b})
		order++
	}
	return heap.Pop(h).(*hnode)
}

func buildCodes(root *hnode) map[rune]string {
	codes := map[rune]string{}
	if root == nil {
		return codes
	}
	if root.leaf { // only one distinct symbol
		codes[root.symbol] = "0"
		return codes
	}
	var walk func(n *hnode, prefix string)
	walk = func(n *hnode, prefix string) {
		if n.leaf {
			codes[n.symbol] = prefix
			return
		}
		walk(n.left, prefix+"0")
		walk(n.right, prefix+"1")
	}
	walk(root, "")
	return codes
}

func encode(text string, codes map[rune]string) string {
	var b strings.Builder
	for _, ch := range text {
		b.WriteString(codes[ch])
	}
	return b.String()
}

func decode(bits string, root *hnode) string {
	if root.leaf {
		return strings.Repeat(string(root.symbol), len(bits))
	}
	var b strings.Builder
	n := root
	for _, bit := range bits {
		if bit == '0' {
			n = n.left
		} else {
			n = n.right
		}
		if n.leaf {
			b.WriteRune(n.symbol)
			n = root
		}
	}
	return b.String()
}

func main() {
	text := "abracadabra"
	root := buildTree(text)
	codes := buildCodes(root)
	syms := make([]rune, 0, len(codes))
	for ch := range codes {
		syms = append(syms, ch)
	}
	sort.Slice(syms, func(i, j int) bool { return syms[i] < syms[j] })
	for _, ch := range syms {
		fmt.Printf("%c: %s\\n", ch, codes[ch])
	}
	bits := encode(text, codes)
	fmt.Printf("encoded: %s\\n", bits)
	fmt.Printf("bits: %d (vs %d as ASCII)\\n", len(bits), len(text)*8)
	fmt.Printf("decoded: %s\\n", decode(bits, root))
}
`,Pt=`// Insertion sort.
//
// Builds a sorted prefix one element at a time: take the next element and
// shift larger elements right until it fits. Like sorting a hand of cards.
//
//	best O(n) (already sorted), average/worst O(n^2), space O(1), stable
//
// Run: go run insertion_sort.go
package main

import (
	"cmp"
	"fmt"
	"strings"
)

func insertionSort[T cmp.Ordered](a []T) {
	for i := 1; i < len(a); i++ {
		key := a[i]
		j := i - 1
		for j >= 0 && a[j] > key {
			a[j+1] = a[j] // shift right
			j--
		}
		a[j+1] = key
	}
}

func join(xs []int) string {
	parts := make([]string, len(xs))
	for i, x := range xs {
		parts[i] = fmt.Sprint(x)
	}
	return strings.Join(parts, " ")
}

func main() {
	data := []int{38, 27, 43, 3, 9, 82, 10, 3}
	fmt.Println("input: ", join(data))
	insertionSort(data)
	fmt.Println("sorted:", join(data))
}
`,Gt=`// Singly linked list with head and tail pointers.
//
// Each node stores a value and a pointer to the next node. No contiguous
// memory or resizing, but reaching index i means walking i links.
//
//	PushFront / PushBack   O(1)
//	InsertAt / RemoveAt    O(n)
//	IndexOf                O(n)
//	Reverse                O(n) time, O(1) extra space
//
// Run: go run linked_list.go
package main

import (
	"fmt"
	"strings"
)

type node[T comparable] struct {
	value T
	next  *node[T]
}

type LinkedList[T comparable] struct {
	head, tail *node[T]
	size       int
}

func (l *LinkedList[T]) PushFront(v T) {
	l.head = &node[T]{value: v, next: l.head}
	if l.tail == nil {
		l.tail = l.head
	}
	l.size++
}

func (l *LinkedList[T]) PushBack(v T) {
	n := &node[T]{value: v}
	if l.tail == nil {
		l.head, l.tail = n, n
	} else {
		l.tail.next = n
		l.tail = n
	}
	l.size++
}

func (l *LinkedList[T]) InsertAt(index int, v T) {
	if index < 0 || index > l.size {
		panic(fmt.Sprintf("index %d out of range", index))
	}
	if index == 0 {
		l.PushFront(v)
		return
	}
	if index == l.size {
		l.PushBack(v)
		return
	}
	prev := l.head
	for i := 0; i < index-1; i++ {
		prev = prev.next
	}
	prev.next = &node[T]{value: v, next: prev.next}
	l.size++
}

func (l *LinkedList[T]) RemoveAt(index int) T {
	if index < 0 || index >= l.size {
		panic(fmt.Sprintf("index %d out of range", index))
	}
	var n *node[T]
	if index == 0 {
		n = l.head
		l.head = n.next
		if l.head == nil {
			l.tail = nil
		}
	} else {
		prev := l.head
		for i := 0; i < index-1; i++ {
			prev = prev.next
		}
		n = prev.next
		prev.next = n.next
		if n == l.tail {
			l.tail = prev
		}
	}
	l.size--
	return n.value
}

// Remove deletes the first node holding v.
func (l *LinkedList[T]) Remove(v T) bool {
	i := l.IndexOf(v)
	if i == -1 {
		return false
	}
	l.RemoveAt(i)
	return true
}

func (l *LinkedList[T]) IndexOf(v T) int {
	i := 0
	for n := l.head; n != nil; n = n.next {
		if n.value == v {
			return i
		}
		i++
	}
	return -1
}

func (l *LinkedList[T]) Reverse() {
	var prev *node[T]
	curr := l.head
	l.tail = l.head
	for curr != nil {
		next := curr.next
		curr.next = prev // flip the pointer
		prev, curr = curr, next
	}
	l.head = prev
}

func (l *LinkedList[T]) String() string {
	parts := []string{}
	for n := l.head; n != nil; n = n.next {
		parts = append(parts, fmt.Sprint(n.value))
	}
	return strings.Join(parts, " ")
}

func main() {
	list := &LinkedList[int]{}
	for _, v := range []int{1, 2, 3} {
		list.PushBack(v)
	}
	list.PushFront(0)
	list.InsertAt(2, 9)
	fmt.Println("list:", list)
	fmt.Printf("removeAt(0): %d\\n", list.RemoveAt(0))
	fmt.Printf("remove(2): %t\\n", list.Remove(2))
	fmt.Printf("indexOf(9): %d\\n", list.IndexOf(9))
	list.Reverse()
	fmt.Println("reversed:", list)
}
`,Mt=`// Merge sort (top-down).
//
// Divide and conquer: split in half, sort each half recursively, then merge
// the two sorted halves by repeatedly taking the smaller front element.
//
//	O(n log n) in every case, space O(n), stable
//
// Run: go run merge_sort.go
package main

import (
	"cmp"
	"fmt"
	"strings"
)

func mergeSort[T cmp.Ordered](a []T) {
	aux := make([]T, len(a)) // one scratch buffer, reused by every merge
	var sort func(lo, hi int)
	sort = func(lo, hi int) {
		if hi <= lo {
			return
		}
		mid := lo + (hi-lo)/2
		sort(lo, mid)
		sort(mid+1, hi)
		copy(aux[lo:hi+1], a[lo:hi+1])
		i, j := lo, mid+1
		for k := lo; k <= hi; k++ {
			switch {
			case i > mid:
				a[k] = aux[j]
				j++
			case j > hi:
				a[k] = aux[i]
				i++
			case aux[j] < aux[i]:
				a[k] = aux[j]
				j++
			default: // <= keeps equal elements in order (stable)
				a[k] = aux[i]
				i++
			}
		}
	}
	sort(0, len(a)-1)
}

func join(xs []int) string {
	parts := make([]string, len(xs))
	for i, x := range xs {
		parts[i] = fmt.Sprint(x)
	}
	return strings.Join(parts, " ")
}

func main() {
	data := []int{38, 27, 43, 3, 9, 82, 10, 3}
	fmt.Println("input: ", join(data))
	mergeSort(data)
	fmt.Println("sorted:", join(data))
}
`,Ht=`// Queue: first in, first out (FIFO), backed by a circular buffer.
//
// Items join at the rear and leave from the front. Front and rear indices
// wrap around instead of shifting elements, so both ends are O(1).
//
//	Enqueue / Dequeue / Peek   O(1) amortized
//
// Run: go run queue.go
package main

import (
	"fmt"
	"strings"
)

type Queue[T any] struct {
	data  []T
	front int
	size  int
}

func NewQueue[T any](capacity int) *Queue[T] {
	return &Queue[T]{data: make([]T, capacity)}
}

func (q *Queue[T]) Len() int      { return q.size }
func (q *Queue[T]) IsEmpty() bool { return q.size == 0 }

func (q *Queue[T]) Enqueue(v T) {
	if q.size == len(q.data) {
		q.grow()
	}
	q.data[(q.front+q.size)%len(q.data)] = v
	q.size++
}

func (q *Queue[T]) Dequeue() T {
	if q.size == 0 {
		panic("dequeue from empty queue")
	}
	v := q.data[q.front]
	var zero T
	q.data[q.front] = zero
	q.front = (q.front + 1) % len(q.data)
	q.size--
	return v
}

func (q *Queue[T]) Peek() T {
	if q.size == 0 {
		panic("peek at empty queue")
	}
	return q.data[q.front]
}

func (q *Queue[T]) grow() {
	next := make([]T, len(q.data)*2)
	for i := 0; i < q.size; i++ {
		next[i] = q.data[(q.front+i)%len(q.data)]
	}
	q.data = next
	q.front = 0
}

func main() {
	q := NewQueue[int](4)
	for v := 1; v <= 5; v++ {
		q.Enqueue(v)
	}
	fmt.Printf("peek: %d\\n", q.Peek())
	fmt.Printf("dequeue: %d\\n", q.Dequeue())
	fmt.Printf("dequeue: %d\\n", q.Dequeue())
	q.Enqueue(6)
	q.Enqueue(7)
	fmt.Printf("size: %d\\n", q.Len())
	parts := []string{}
	for !q.IsEmpty() {
		parts = append(parts, fmt.Sprint(q.Dequeue()))
	}
	fmt.Println("drain:", strings.Join(parts, " "))
}
`,Kt=`// Quick sort (Lomuto partition, median-of-three pivot).
//
// Pick a pivot, partition so smaller values go left and larger go right, then
// recurse on each side. The pivot lands in its final position after each
// pass. Median-of-three avoids the O(n^2) worst case on already-sorted input.
//
//	average O(n log n), worst O(n^2), space O(log n), not stable
//
// Run: go run quick_sort.go
package main

import (
	"cmp"
	"fmt"
	"strings"
)

func partition[T cmp.Ordered](a []T, lo, hi int) int {
	mid := lo + (hi-lo)/2
	// order a[lo], a[mid], a[hi]; then use the median as the pivot
	if a[mid] < a[lo] {
		a[mid], a[lo] = a[lo], a[mid]
	}
	if a[hi] < a[lo] {
		a[hi], a[lo] = a[lo], a[hi]
	}
	if a[mid] < a[hi] {
		a[mid], a[hi] = a[hi], a[mid]
	}
	pivot := a[hi]
	i := lo
	for j := lo; j < hi; j++ {
		if a[j] < pivot {
			a[i], a[j] = a[j], a[i]
			i++
		}
	}
	a[i], a[hi] = a[hi], a[i]
	return i
}

func quickSortRange[T cmp.Ordered](a []T, lo, hi int) {
	for lo < hi {
		p := partition(a, lo, hi)
		// recurse into the smaller side to keep stack depth O(log n)
		if p-lo < hi-p {
			quickSortRange(a, lo, p-1)
			lo = p + 1
		} else {
			quickSortRange(a, p+1, hi)
			hi = p - 1
		}
	}
}

func quickSort[T cmp.Ordered](a []T) { quickSortRange(a, 0, len(a)-1) }

func join(xs []int) string {
	parts := make([]string, len(xs))
	for i, x := range xs {
		parts[i] = fmt.Sprint(x)
	}
	return strings.Join(parts, " ")
}

func main() {
	data := []int{38, 27, 43, 3, 9, 82, 10, 3}
	fmt.Println("input: ", join(data))
	quickSort(data)
	fmt.Println("sorted:", join(data))
}
`,Wt=`// Red-black tree (CLRS algorithm, with a shared NIL sentinel).
//
// A self-balancing binary search tree. Rules:
//  1. Every node is red or black.     2. The root is black.
//  3. A red node has no red children. 4. Every root-to-leaf path has the same
//     number of black nodes (black-height).
//
// Recoloring and rotations after insert/delete keep height <= 2 log2(n + 1).
//
//	Contains / Insert / Delete   O(log n)
//
// Run: go run red_black_tree.go
package main

import (
	"fmt"
	"strings"
)

type color bool

const (
	red   color = true
	black color = false
)

type rbNode struct {
	key                 int
	color               color
	left, right, parent *rbNode
}

type RedBlackTree struct {
	nil_ *rbNode
	root *rbNode
}

func NewRedBlackTree() *RedBlackTree {
	sentinel := &rbNode{color: black}
	sentinel.left, sentinel.right, sentinel.parent = sentinel, sentinel, sentinel
	return &RedBlackTree{nil_: sentinel, root: sentinel}
}

func (t *RedBlackTree) Contains(key int) bool {
	n := t.root
	for n != t.nil_ {
		if key == n.key {
			return true
		}
		if key < n.key {
			n = n.left
		} else {
			n = n.right
		}
	}
	return false
}

func (t *RedBlackTree) leftRotate(x *rbNode) {
	y := x.right
	x.right = y.left
	if y.left != t.nil_ {
		y.left.parent = x
	}
	y.parent = x.parent
	switch {
	case x.parent == t.nil_:
		t.root = y
	case x == x.parent.left:
		x.parent.left = y
	default:
		x.parent.right = y
	}
	y.left = x
	x.parent = y
}

func (t *RedBlackTree) rightRotate(x *rbNode) {
	y := x.left
	x.left = y.right
	if y.right != t.nil_ {
		y.right.parent = x
	}
	y.parent = x.parent
	switch {
	case x.parent == t.nil_:
		t.root = y
	case x == x.parent.right:
		x.parent.right = y
	default:
		x.parent.left = y
	}
	y.right = x
	x.parent = y
}

func (t *RedBlackTree) Insert(key int) {
	parent, n := t.nil_, t.root
	for n != t.nil_ {
		parent = n
		if key == n.key {
			return // no duplicates
		}
		if key < n.key {
			n = n.left
		} else {
			n = n.right
		}
	}
	z := &rbNode{key: key, color: red, left: t.nil_, right: t.nil_, parent: parent}
	switch {
	case parent == t.nil_:
		t.root = z
	case key < parent.key:
		parent.left = z
	default:
		parent.right = z
	}
	t.insertFixup(z)
}

func (t *RedBlackTree) insertFixup(z *rbNode) {
	for z.parent.color == red {
		g := z.parent.parent
		if z.parent == g.left {
			uncle := g.right
			if uncle.color == red { // case 1: recolor
				z.parent.color, uncle.color, g.color = black, black, red
				z = g
			} else {
				if z == z.parent.right { // case 2: inner child
					z = z.parent
					t.leftRotate(z)
				}
				z.parent.color, g.color = black, red // case 3: outer child
				t.rightRotate(g)
			}
		} else { // mirror image
			uncle := g.left
			if uncle.color == red {
				z.parent.color, uncle.color, g.color = black, black, red
				z = g
			} else {
				if z == z.parent.left {
					z = z.parent
					t.rightRotate(z)
				}
				z.parent.color, g.color = black, red
				t.leftRotate(g)
			}
		}
	}
	t.root.color = black
}

func (t *RedBlackTree) transplant(u, v *rbNode) {
	switch {
	case u.parent == t.nil_:
		t.root = v
	case u == u.parent.left:
		u.parent.left = v
	default:
		u.parent.right = v
	}
	v.parent = u.parent
}

func (t *RedBlackTree) minimum(n *rbNode) *rbNode {
	for n.left != t.nil_ {
		n = n.left
	}
	return n
}

func (t *RedBlackTree) Delete(key int) bool {
	z := t.root
	for z != t.nil_ && z.key != key {
		if key < z.key {
			z = z.left
		} else {
			z = z.right
		}
	}
	if z == t.nil_ {
		return false
	}
	y, yColor := z, z.color
	var x *rbNode
	switch {
	case z.left == t.nil_:
		x = z.right
		t.transplant(z, z.right)
	case z.right == t.nil_:
		x = z.left
		t.transplant(z, z.left)
	default:
		y = t.minimum(z.right) // in-order successor
		yColor = y.color
		x = y.right
		if y.parent == z {
			x.parent = y
		} else {
			t.transplant(y, y.right)
			y.right = z.right
			y.right.parent = y
		}
		t.transplant(z, y)
		y.left = z.left
		y.left.parent = y
		y.color = z.color
	}
	if yColor == black {
		t.deleteFixup(x)
	}
	return true
}

func (t *RedBlackTree) deleteFixup(x *rbNode) {
	for x != t.root && x.color == black {
		if x == x.parent.left {
			w := x.parent.right
			if w.color == red { // case 1
				w.color, x.parent.color = black, red
				t.leftRotate(x.parent)
				w = x.parent.right
			}
			if w.left.color == black && w.right.color == black { // case 2
				w.color = red
				x = x.parent
			} else {
				if w.right.color == black { // case 3
					w.left.color, w.color = black, red
					t.rightRotate(w)
					w = x.parent.right
				}
				w.color = x.parent.color // case 4
				x.parent.color, w.right.color = black, black
				t.leftRotate(x.parent)
				x = t.root
			}
		} else { // mirror image
			w := x.parent.left
			if w.color == red {
				w.color, x.parent.color = black, red
				t.rightRotate(x.parent)
				w = x.parent.left
			}
			if w.right.color == black && w.left.color == black {
				w.color = red
				x = x.parent
			} else {
				if w.left.color == black {
					w.right.color, w.color = black, red
					t.leftRotate(w)
					w = x.parent.left
				}
				w.color = x.parent.color
				x.parent.color, w.left.color = black, black
				t.rightRotate(x.parent)
				x = t.root
			}
		}
	}
	x.color = black
}

func (t *RedBlackTree) InOrder() []int {
	out := []int{}
	var walk func(n *rbNode)
	walk = func(n *rbNode) {
		if n == t.nil_ {
			return
		}
		walk(n.left)
		out = append(out, n.key)
		walk(n.right)
	}
	walk(t.root)
	return out
}

// BlackHeight returns the black-height, or -1 if any red-black rule is broken.
func (t *RedBlackTree) BlackHeight() int {
	var check func(n *rbNode) int
	check = func(n *rbNode) int {
		if n == t.nil_ {
			return 0
		}
		if n.color == red && (n.left.color == red || n.right.color == red) {
			return -1
		}
		lh, rh := check(n.left), check(n.right)
		if lh == -1 || rh == -1 || lh != rh {
			return -1
		}
		if n.color == black {
			return lh + 1
		}
		return lh
	}
	if t.root.color != black {
		return -1
	}
	return check(t.root)
}

func join(xs []int) string {
	parts := make([]string, len(xs))
	for i, x := range xs {
		parts[i] = fmt.Sprint(x)
	}
	return strings.Join(parts, " ")
}

func main() {
	t := NewRedBlackTree()
	for k := 1; k <= 10; k++ {
		t.Insert(k)
	}
	fmt.Println("in-order:", join(t.InOrder()))
	fmt.Printf("root: %d black-height: %d\\n", t.root.key, t.BlackHeight())
	for _, k := range []int{4, 1, 7} {
		t.Delete(k)
	}
	fmt.Println("after deleting 4 1 7:", join(t.InOrder()))
	fmt.Printf("root: %d black-height: %d\\n", t.root.key, t.BlackHeight())
	fmt.Printf("contains(5): %t contains(7): %t\\n", t.Contains(5), t.Contains(7))
}
`,Vt=`// Stack: last in, first out (LIFO), backed by a growable slice.
//
//	Push / Pop / Peek   O(1) amortized
//
// Run: go run stack.go
package main

import "fmt"

type Stack[T any] struct {
	items []T
}

func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }

func (s *Stack[T]) Pop() T {
	if len(s.items) == 0 {
		panic("pop from empty stack (underflow)")
	}
	v := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return v
}

func (s *Stack[T]) Peek() T {
	if len(s.items) == 0 {
		panic("peek at empty stack")
	}
	return s.items[len(s.items)-1]
}

func (s *Stack[T]) IsEmpty() bool { return len(s.items) == 0 }
func (s *Stack[T]) Len() int      { return len(s.items) }

func main() {
	s := &Stack[int]{}
	for _, v := range []int{10, 20, 30} {
		s.Push(v)
	}
	fmt.Printf("peek: %d\\n", s.Peek())
	fmt.Printf("pop: %d\\n", s.Pop())
	fmt.Printf("pop: %d\\n", s.Pop())
	fmt.Printf("size: %d\\n", s.Len())
	fmt.Printf("pop: %d\\n", s.Pop())
	fmt.Printf("isEmpty: %t\\n", s.IsEmpty())
}
`,Qt=`/**
 * A* search on a weighted grid.
 *
 * Like Dijkstra, but ranks cells by f = g + h, where g is the cost so far and
 * h is the Manhattan distance to the goal. The heuristic never overestimates,
 * so A* still finds the cheapest path while exploring far fewer cells.
 *
 *   time O((V + E) log V) worst case, usually much less
 *
 * Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
 * Run: node a_star.js
 */
const GRID = ['S...#....', '.##.#.##.', '.#..~..#.', '.#.##~.#.', '...#..~.E'];
const DIRS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
]; // up, right, down, left
const key = (r, c) => r * 1000 + c;
function find(grid, ch) {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
  throw new Error(\`\${ch} not in grid\`);
}

function buildPath(prev, goal) {
  const path = [];
  let cell = goal;
  while (cell) {
    path.push(cell);
    cell = prev.get(key(cell[0], cell[1])) || null;
  }
  return path.reverse();
}

function draw(grid, path, marks) {
  const on = new Set(path.map(([r, c]) => key(r, c)));
  grid.forEach((row, r) => {
    console.log(
      [...row].map((ch, c) => (on.has(key(r, c)) && marks.includes(ch) ? '*' : ch)).join('')
    );
  });
}

const COST = { '.': 1, S: 1, E: 1, '~': 5 };
/** Minimal binary min-heap ordered by a comparison function. */
class PriorityQueue {
  constructor(less) {
    this.less = less;
    this.d = [];
  }

  get size() {
    return this.d.length;
  }

  push(x) {
    const d = this.d;
    d.push(x);
    let i = d.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(d[i], d[p])) break;
      [d[i], d[p]] = [d[p], d[i]];
      i = p;
    }
  }

  pop() {
    const d = this.d;
    const top = d[0];
    const last = d.pop();
    if (d.length > 0) {
      d[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < d.length && this.less(d[l], d[m])) m = l;
        if (r < d.length && this.less(d[r], d[m])) m = r;
        if (m === i) break;
        [d[i], d[m]] = [d[m], d[i]];
        i = m;
      }
    }
    return top;
  }
}

/** Lexicographic comparison of number tuples. */
const tupleLess = (a, b) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
};

/** Cheapest path; cost is -1 and path [] if the goal is unreachable. */
function aStar(grid, start, goal) {
  const rows = grid.length;
  const cols = grid[0].length;
  const h = (r, c) => Math.abs(r - goal[0]) + Math.abs(c - goal[1]);
  const g = new Map([[key(...start), 0]]);
  const prev = new Map([[key(...start), null]]);
  const closed = new Set();
  const open = new PriorityQueue(tupleLess); // [f, g, row, col]
  open.push([h(...start), 0, ...start]);
  while (open.size > 0) {
    const [, cost, r, c] = open.pop();
    if (closed.has(key(r, c))) continue;
    closed.add(key(r, c));
    if (r === goal[0] && c === goal[1]) break;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === '#') continue;
      const ng = cost + COST[grid[nr][nc]];
      const known = g.get(key(nr, nc));
      if (known === undefined || ng < known) {
        g.set(key(nr, nc), ng);
        prev.set(key(nr, nc), [r, c]);
        open.push([ng + h(nr, nc), ng, nr, nc]);
      }
    }
  }
  if (!closed.has(key(...goal))) return { cost: -1, path: [] };
  return { cost: g.get(key(...goal)), path: buildPath(prev, goal) };
}

const { cost, path } = aStar(GRID, find(GRID, 'S'), find(GRID, 'E'));
console.log(\`cost: \${cost}\`);
draw(GRID, path, '.~');
`,Ut=`/**
 * Breadth-first search on a grid.
 *
 * Explores outward in rings from the start using a FIFO queue, so the first
 * time it reaches the goal it has found a path with the fewest steps.
 * Ignores weights.
 *
 *   time O(V + E), space O(V)
 *
 * Grid legend: S start, E end, # wall, ~ heavy cell (BFS treats it as normal).
 * Run: node bfs.js
 */
const GRID = ['S...#....', '.##.#.##.', '.#..~..#.', '.#.##~.#.', '...#..~.E'];
const DIRS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
]; // up, right, down, left
const key = (r, c) => r * 1000 + c;
function find(grid, ch) {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
  throw new Error(\`\${ch} not in grid\`);
}

function buildPath(prev, goal) {
  const path = [];
  let cell = goal;
  while (cell) {
    path.push(cell);
    cell = prev.get(key(cell[0], cell[1])) || null;
  }
  return path.reverse();
}

function draw(grid, path, marks) {
  const on = new Set(path.map(([r, c]) => key(r, c)));
  grid.forEach((row, r) => {
    console.log(
      [...row].map((ch, c) => (on.has(key(r, c)) && marks.includes(ch) ? '*' : ch)).join('')
    );
  });
}

/** Shortest path as a list of [row, col], or [] if unreachable. */
function bfs(grid, start, goal) {
  const rows = grid.length;
  const cols = grid[0].length;
  const prev = new Map([[key(...start), null]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    if (r === goal[0] && c === goal[1]) break;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        grid[nr][nc] !== '#' &&
        !prev.has(key(nr, nc))
      ) {
        prev.set(key(nr, nc), [r, c]);
        queue.push([nr, nc]);
      }
    }
  }
  return prev.has(key(...goal)) ? buildPath(prev, goal) : [];
}

const path = bfs(GRID, find(GRID, 'S'), find(GRID, 'E'));
console.log(\`steps: \${path.length - 1}\`);
draw(GRID, path, '.');
`,Jt=`/**
 * Binary min-heap stored in an array.
 *
 * A complete binary tree where every parent is <= its children, so the
 * smallest value is always at index 0. Children of i are 2i+1 and 2i+2;
 * the parent is (i-1)/2. Pass a custom \`less\` for other orderings.
 *
 *   peek            O(1)
 *   push / pop      O(log n)
 *   heapify (build) O(n)
 *
 * Run: node binary_heap.js
 */
class MinHeap {
  constructor(values = [], less = (a, b) => a < b) {
    this.less = less;
    this.data = values.slice();
    // Floyd's bottom-up build: sift down every internal node, last first.
    for (let i = Math.floor(this.data.length / 2) - 1; i >= 0; i--) this.siftDown(i);
  }

  get size() {
    return this.data.length;
  }

  peek() {
    if (this.data.length === 0) throw new RangeError('peek at empty heap');
    return this.data[0];
  }

  push(value) {
    this.data.push(value);
    this.siftUp(this.data.length - 1);
  }

  pop() {
    if (this.data.length === 0) throw new RangeError('pop from empty heap');
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0) {
      this.data[0] = last; // move last element to the root...
      this.siftDown(0); //    ...and let it sink
    }
    return top;
  }

  siftUp(i) {
    const d = this.data;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.less(d[i], d[parent])) break;
      [d[i], d[parent]] = [d[parent], d[i]];
      i = parent;
    }
  }

  siftDown(i) {
    const d = this.data;
    const n = d.length;
    for (;;) {
      const left = 2 * i + 1;
      const right = left + 1;
      let smallest = i;
      if (left < n && this.less(d[left], d[smallest])) smallest = left;
      if (right < n && this.less(d[right], d[smallest])) smallest = right;
      if (smallest === i) return;
      [d[i], d[smallest]] = [d[smallest], d[i]];
      i = smallest;
    }
  }
}

const h = new MinHeap();
for (const v of [5, 3, 8, 1, 9, 2]) h.push(v);
console.log(\`peek: \${h.peek()}\`);
const out = [];
while (h.size > 0) out.push(h.pop());
console.log(\`extracted: \${out.join(' ')}\`);
const built = new MinHeap([9, 4, 7, 1, 8, 2]);
console.log(\`heapify: \${built.data.join(' ')}\`);
`,Zt=`/**
 * Bubble sort.
 *
 * Repeatedly walks the array swapping adjacent out-of-order pairs. After each
 * pass the largest remaining value has "bubbled" to the end. Stops early if a
 * pass makes no swaps.
 *
 *   best O(n) (already sorted), average/worst O(n^2), space O(1), stable
 *
 * Run: node bubble_sort.js
 */
function bubbleSort(a) {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
}

const data = [38, 27, 43, 3, 9, 82, 10, 3];
console.log(\`input:  \${data.join(' ')}\`);
bubbleSort(data);
console.log(\`sorted: \${data.join(' ')}\`);
`,Yt=`/**
 * Circular array (ring buffer) used as a double-ended queue.
 *
 * A fixed block of memory whose end wraps around to its start. \`head\` marks
 * the front and every position is computed modulo the capacity, so adding or
 * removing at either end never shifts elements. Grows x2 when full.
 *
 *   push/pop front   O(1)
 *   push/pop back    O(1)
 *   get(i)           O(1)   physical index = (head + i) % capacity
 *
 * Run: node circular_array.js
 */
class CircularArray {
  constructor(capacity = 4) {
    this.head = 0;
    this.count = 0;
    this.data = new Array(capacity);
  }

  get size() {
    return this.count;
  }

  get capacity() {
    return this.data.length;
  }

  grow() {
    const next = new Array(this.capacity * 2);
    for (let i = 0; i < this.count; i++) next[i] = this.data[(this.head + i) % this.capacity]; // unroll
    this.data = next;
    this.head = 0;
  }

  pushBack(value) {
    if (this.count === this.capacity) this.grow();
    this.data[(this.head + this.count) % this.capacity] = value;
    this.count++;
  }

  pushFront(value) {
    if (this.count === this.capacity) this.grow();
    this.head = (this.head - 1 + this.capacity) % this.capacity;
    this.data[this.head] = value;
    this.count++;
  }

  popFront() {
    if (this.count === 0) throw new RangeError('pop from empty buffer');
    const value = this.data[this.head];
    this.data[this.head] = undefined;
    this.head = (this.head + 1) % this.capacity;
    this.count--;
    return value;
  }

  popBack() {
    if (this.count === 0) throw new RangeError('pop from empty buffer');
    const idx = (this.head + this.count - 1) % this.capacity;
    const value = this.data[idx];
    this.data[idx] = undefined;
    this.count--;
    return value;
  }

  get(i) {
    if (i < 0 || i >= this.count) throw new RangeError(\`index \${i} out of range\`);
    return this.data[(this.head + i) % this.capacity];
  }

  *[Symbol.iterator]() {
    for (let i = 0; i < this.count; i++) yield this.get(i);
  }
}

const ring = new CircularArray(4);
for (const v of [1, 2, 3]) ring.pushBack(v);
ring.pushFront(0);
ring.pushBack(4); // full -> grows to 8
console.log(\`contents: \${[...ring].join(' ')}\`);
console.log(\`capacity: \${ring.capacity}\`);
console.log(\`popFront: \${ring.popFront()}\`);
console.log(\`popBack: \${ring.popBack()}\`);
console.log(\`get(1): \${ring.get(1)}\`);
console.log(\`size: \${ring.size}\`);
`,Xt=`/**
 * Circular singly linked list, tracked by a single tail pointer.
 *
 * The last node points back to the first instead of to null, so head is just
 * tail.next and both ends are reachable in O(1).
 *
 *   insertFront / insertBack   O(1)
 *   deleteFront                O(1)
 *   deleteBack                 O(n)  (must find the node before tail)
 *   rotate                     O(1)
 *
 * Includes the Josephus problem: n people in a circle, every k-th eliminated.
 *
 * Run: node circular_linked_list.js
 */
class CNode {
  constructor(value) {
    this.value = value;
    this.next = this;
  }
}

class CircularLinkedList {
  constructor() {
    this.tail = null;
    this.size = 0;
  }

  insertFront(value) {
    const node = new CNode(value);
    if (!this.tail) {
      this.tail = node;
    } else {
      node.next = this.tail.next;
      this.tail.next = node;
    }
    this.size++;
  }

  insertBack(value) {
    this.insertFront(value);
    this.tail = this.tail.next; // the new front becomes the tail
  }

  deleteFront() {
    if (!this.tail) throw new RangeError('delete from empty list');
    const head = this.tail.next;
    if (head === this.tail) this.tail = null;
    else this.tail.next = head.next;
    this.size--;
    return head.value;
  }

  deleteBack() {
    if (!this.tail) throw new RangeError('delete from empty list');
    const old = this.tail;
    if (old.next === old) {
      this.tail = null;
    } else {
      let prev = old.next;
      while (prev.next !== old) prev = prev.next; // walk around to the node before tail
      prev.next = old.next;
      this.tail = prev;
    }
    this.size--;
    return old.value;
  }

  /** Move the head to the back. */
  rotate() {
    if (this.tail) this.tail = this.tail.next;
  }

  *[Symbol.iterator]() {
    if (!this.tail) return;
    let node = this.tail.next;
    do {
      yield node.value;
      node = node.next;
    } while (node !== this.tail.next);
  }
}

/** Elimination order and survivor for people 1..n, every k-th out. */
function josephus(n, k) {
  const circle = new CircularLinkedList();
  for (let i = 1; i <= n; i++) circle.insertBack(i);
  const order = [];
  let prev = circle.tail;
  while (circle.size > 1) {
    for (let s = 0; s < k - 1; s++) prev = prev.next;
    const victim = prev.next;
    prev.next = victim.next; // unlink
    if (victim === circle.tail) circle.tail = prev;
    circle.size--;
    order.push(victim.value);
  }
  return { order, survivor: circle.tail.value };
}

const c = new CircularLinkedList();
for (let v = 1; v <= 5; v++) c.insertBack(v);
c.insertFront(0);
console.log(\`list: \${[...c].join(' ')}\`);
c.rotate();
console.log(\`rotated: \${[...c].join(' ')}\`);
console.log(\`deleteFront: \${c.deleteFront()}\`);
console.log(\`deleteBack: \${c.deleteBack()}\`);
console.log(\`list: \${[...c].join(' ')}\`);
const { order, survivor } = josephus(7, 3);
console.log(\`josephus(7,3) order: \${order.join(' ')} survivor: \${survivor}\`);
`,ne=`/**
 * Depth-first search on a grid (iterative, with an explicit stack).
 *
 * Dives as deep as possible along one branch before backtracking. It finds
 * *a* path, but usually not the shortest one.
 *
 *   time O(V + E), space O(V)
 *
 * Grid legend: S start, E end, # wall.
 * Run: node dfs.js
 */
const GRID = ['S...#....', '.##.#.##.', '.#..~..#.', '.#.##~.#.', '...#..~.E'];
const DIRS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
]; // up, right, down, left
const key = (r, c) => r * 1000 + c;
function find(grid, ch) {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
  throw new Error(\`\${ch} not in grid\`);
}

function buildPath(prev, goal) {
  const path = [];
  let cell = goal;
  while (cell) {
    path.push(cell);
    cell = prev.get(key(cell[0], cell[1])) || null;
  }
  return path.reverse();
}

function draw(grid, path, marks) {
  const on = new Set(path.map(([r, c]) => key(r, c)));
  grid.forEach((row, r) => {
    console.log(
      [...row].map((ch, c) => (on.has(key(r, c)) && marks.includes(ch) ? '*' : ch)).join('')
    );
  });
}

function dfs(grid, start, goal) {
  const rows = grid.length;
  const cols = grid[0].length;
  const prev = new Map([[key(...start), null]]);
  const seen = new Set();
  const stack = [start];
  while (stack.length > 0) {
    const [r, c] = stack.pop();
    if (seen.has(key(r, c))) continue;
    seen.add(key(r, c));
    if (r === goal[0] && c === goal[1]) break;
    // push in reverse so "up" is explored first
    for (let d = DIRS.length - 1; d >= 0; d--) {
      const nr = r + DIRS[d][0];
      const nc = c + DIRS[d][1];
      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        grid[nr][nc] !== '#' &&
        !seen.has(key(nr, nc))
      ) {
        prev.set(key(nr, nc), [r, c]);
        stack.push([nr, nc]);
      }
    }
  }
  return seen.has(key(...goal)) ? buildPath(prev, goal) : [];
}

const path = dfs(GRID, find(GRID, 'S'), find(GRID, 'E'));
console.log(\`found: \${path.length > 0} steps: \${path.length - 1}\`);
draw(GRID, path, '.');
`,te=`/**
 * Dijkstra's shortest path on a weighted grid.
 *
 * Always expands the unvisited cell with the lowest total cost so far
 * (min-heap). Finds the cheapest path when all weights are non-negative.
 *
 *   time O((V + E) log V), space O(V)
 *
 * Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
 * Run: node dijkstra.js
 */
const GRID = ['S...#....', '.##.#.##.', '.#..~..#.', '.#.##~.#.', '...#..~.E'];
const DIRS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
]; // up, right, down, left
const key = (r, c) => r * 1000 + c;
function find(grid, ch) {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
  throw new Error(\`\${ch} not in grid\`);
}

function buildPath(prev, goal) {
  const path = [];
  let cell = goal;
  while (cell) {
    path.push(cell);
    cell = prev.get(key(cell[0], cell[1])) || null;
  }
  return path.reverse();
}

function draw(grid, path, marks) {
  const on = new Set(path.map(([r, c]) => key(r, c)));
  grid.forEach((row, r) => {
    console.log(
      [...row].map((ch, c) => (on.has(key(r, c)) && marks.includes(ch) ? '*' : ch)).join('')
    );
  });
}

const COST = { '.': 1, S: 1, E: 1, '~': 5 };
/** Minimal binary min-heap ordered by a comparison function. */
class PriorityQueue {
  constructor(less) {
    this.less = less;
    this.d = [];
  }

  get size() {
    return this.d.length;
  }

  push(x) {
    const d = this.d;
    d.push(x);
    let i = d.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(d[i], d[p])) break;
      [d[i], d[p]] = [d[p], d[i]];
      i = p;
    }
  }

  pop() {
    const d = this.d;
    const top = d[0];
    const last = d.pop();
    if (d.length > 0) {
      d[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < d.length && this.less(d[l], d[m])) m = l;
        if (r < d.length && this.less(d[r], d[m])) m = r;
        if (m === i) break;
        [d[i], d[m]] = [d[m], d[i]];
        i = m;
      }
    }
    return top;
  }
}

/** Lexicographic comparison of number tuples. */
const tupleLess = (a, b) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
};

/** Cheapest path; cost is -1 and path [] if the goal is unreachable. */
function dijkstra(grid, start, goal) {
  const rows = grid.length;
  const cols = grid[0].length;
  const dist = new Map([[key(...start), 0]]);
  const prev = new Map([[key(...start), null]]);
  const done = new Set();
  const pq = new PriorityQueue(tupleLess); // [dist, row, col]
  pq.push([0, ...start]);
  while (pq.size > 0) {
    const [d, r, c] = pq.pop();
    if (done.has(key(r, c))) continue; // stale queue entry
    done.add(key(r, c));
    if (r === goal[0] && c === goal[1]) break;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === '#') continue;
      const nd = d + COST[grid[nr][nc]];
      const known = dist.get(key(nr, nc));
      if (known === undefined || nd < known) {
        dist.set(key(nr, nc), nd);
        prev.set(key(nr, nc), [r, c]);
        pq.push([nd, nr, nc]);
      }
    }
  }
  if (!done.has(key(...goal))) return { cost: -1, path: [] };
  return { cost: dist.get(key(...goal)), path: buildPath(prev, goal) };
}

const { cost, path } = dijkstra(GRID, find(GRID, 'S'), find(GRID, 'E'));
console.log(\`cost: \${cost}\`);
draw(GRID, path, '.~');
`,ee=`/**
 * Dynamic array (like JavaScript's Array, Java's ArrayList, C++'s vector).
 *
 * Elements live in one contiguous block with spare capacity. When it fills up
 * we allocate a block twice as big and copy everything over, so append is
 * O(1) amortized. When it drops to 1/4 full we halve the capacity.
 *
 *   get / set        O(1)
 *   append / pop     O(1) amortized
 *   insert / remove  O(n)   (elements after i must shift)
 *
 * Run: node dynamic_array.js
 */
class DynamicArray {
  constructor(capacity = 4) {
    this.count = 0;
    this.data = new Array(capacity);
  }

  get size() {
    return this.count;
  }

  get capacity() {
    return this.data.length;
  }

  resize(newCapacity) {
    const next = new Array(newCapacity);
    for (let i = 0; i < this.count; i++) next[i] = this.data[i]; // O(n) copy
    this.data = next;
  }

  check(i) {
    if (i < 0 || i >= this.count) throw new RangeError(\`index \${i} out of range\`);
  }

  get(i) {
    this.check(i);
    return this.data[i];
  }

  set(i, value) {
    this.check(i);
    this.data[i] = value;
  }

  append(value) {
    if (this.count === this.capacity) this.resize(this.capacity * 2);
    this.data[this.count++] = value;
  }

  insert(i, value) {
    if (i < 0 || i > this.count) throw new RangeError(\`index \${i} out of range\`);
    if (this.count === this.capacity) this.resize(this.capacity * 2);
    for (let k = this.count; k > i; k--) this.data[k] = this.data[k - 1]; // shift right
    this.data[i] = value;
    this.count++;
  }

  remove(i) {
    this.check(i);
    const value = this.data[i];
    for (let k = i; k < this.count - 1; k++) this.data[k] = this.data[k + 1]; // shift left
    this.data[--this.count] = undefined;
    this.maybeShrink();
    return value;
  }

  pop() {
    if (this.count === 0) throw new RangeError('pop from empty array');
    const value = this.data[--this.count];
    this.data[this.count] = undefined;
    this.maybeShrink();
    return value;
  }

  maybeShrink() {
    if (this.count > 0 && this.count <= Math.floor(this.capacity / 4) && this.capacity > 4) {
      this.resize(Math.floor(this.capacity / 2));
    }
  }

  *[Symbol.iterator]() {
    for (let i = 0; i < this.count; i++) yield this.data[i];
  }
}

const arr = new DynamicArray();
for (let i = 0; i < 9; i++) arr.append(i * i);
console.log(\`size: \${arr.size} capacity: \${arr.capacity}\`);
console.log(\`get(3): \${arr.get(3)}\`);
arr.insert(0, 100);
console.log(\`remove(4): \${arr.remove(4)}\`);
console.log(\`contents: \${[...arr].join(' ')}\`);
while (arr.size > 2) arr.pop();
console.log(\`size: \${arr.size} capacity: \${arr.capacity}\`);
`,re=`/**
 * Heap sort.
 *
 * Phase 1 rearranges the array into a max-heap in place (largest at index 0).
 * Phase 2 repeatedly swaps the root to the end, shrinks the heap by one, and
 * sifts the new root down.
 *
 *   O(n log n) in every case, space O(1), not stable
 *
 * Run: node heap_sort.js
 */
function siftDown(a, i, size) {
  for (;;) {
    const left = 2 * i + 1;
    const right = left + 1;
    let largest = i;
    if (left < size && a[left] > a[largest]) largest = left;
    if (right < size && a[right] > a[largest]) largest = right;
    if (largest === i) return;
    [a[i], a[largest]] = [a[largest], a[i]];
    i = largest;
  }
}

function heapSort(a) {
  const n = a.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(a, i, n); // build max-heap
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]]; // move max to its final place
    siftDown(a, 0, end);
  }
}

const data = [38, 27, 43, 3, 9, 82, 10, 3];
console.log(\`input:  \${data.join(' ')}\`);
heapSort(data);
console.log(\`sorted: \${data.join(' ')}\`);
`,ie=`/**
 * Huffman coding.
 *
 * Builds an optimal prefix-free code: frequent symbols get short codes, rare
 * ones long codes. Start with one leaf per symbol in a min-priority queue
 * keyed by frequency, then repeatedly merge the two lightest trees until one
 * remains. Left edges are 0, right edges are 1.
 *
 * Ties are broken by creation order (leaves sorted by frequency, then
 * symbol), so the output is deterministic.
 *
 *   build O(n log n) for n distinct symbols
 *
 * Run: node huffman.js
 */
/** Minimal binary min-heap ordered by (weight, order). */
class NodeQueue {
  constructor() {
    this.d = [];
    this.less = (a, b) => (a.weight !== b.weight ? a.weight < b.weight : a.order < b.order);
  }

  get size() {
    return this.d.length;
  }

  push(x) {
    const d = this.d;
    d.push(x);
    let i = d.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(d[i], d[p])) break;
      [d[i], d[p]] = [d[p], d[i]];
      i = p;
    }
  }

  pop() {
    const d = this.d;
    const top = d[0];
    const last = d.pop();
    if (d.length > 0) {
      d[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < d.length && this.less(d[l], d[m])) m = l;
        if (r < d.length && this.less(d[r], d[m])) m = r;
        if (m === i) break;
        [d[i], d[m]] = [d[m], d[i]];
        i = m;
      }
    }
    return top;
  }
}

function buildTree(text) {
  const freq = new Map();
  for (const ch of text) freq.set(ch, (freq.get(ch) || 0) + 1);
  const leaves = [...freq.entries()].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1));
  const pq = new NodeQueue();
  let order = 0;
  for (const [symbol, weight] of leaves) pq.push({ weight, order: order++, symbol });
  if (pq.size === 0) return null;
  while (pq.size > 1) {
    const a = pq.pop();
    const b = pq.pop();
    pq.push({ weight: a.weight + b.weight, order: order++, left: a, right: b });
  }
  return pq.pop();
}

function buildCodes(root) {
  const codes = new Map();
  if (!root) return codes;
  if (root.symbol !== undefined) {
    codes.set(root.symbol, '0'); // only one distinct symbol
    return codes;
  }
  const walk = (node, prefix) => {
    if (node.symbol !== undefined) codes.set(node.symbol, prefix);
    else {
      walk(node.left, prefix + '0');
      walk(node.right, prefix + '1');
    }
  };
  walk(root, '');
  return codes;
}

function encode(text, codes) {
  return [...text].map((ch) => codes.get(ch)).join('');
}

function decode(bits, root) {
  if (root.symbol !== undefined) return root.symbol.repeat(bits.length);
  let out = '';
  let node = root;
  for (const bit of bits) {
    node = bit === '0' ? node.left : node.right;
    if (node.symbol !== undefined) {
      out += node.symbol;
      node = root;
    }
  }
  return out;
}

const text = 'abracadabra';
const root = buildTree(text);
const codes = buildCodes(root);
for (const sym of [...codes.keys()].sort()) console.log(\`\${sym}: \${codes.get(sym)}\`);
const bits = encode(text, codes);
console.log(\`encoded: \${bits}\`);
console.log(\`bits: \${bits.length} (vs \${text.length * 8} as ASCII)\`);
console.log(\`decoded: \${decode(bits, root)}\`);
`,ae=`/**
 * Insertion sort.
 *
 * Builds a sorted prefix one element at a time: take the next element and
 * shift larger elements right until it fits. Like sorting a hand of cards.
 *
 *   best O(n) (already sorted), average/worst O(n^2), space O(1), stable
 *
 * Run: node insertion_sort.js
 */
function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j]; // shift right
      j--;
    }
    a[j + 1] = key;
  }
}

const data = [38, 27, 43, 3, 9, 82, 10, 3];
console.log(\`input:  \${data.join(' ')}\`);
insertionSort(data);
console.log(\`sorted: \${data.join(' ')}\`);
`,oe=`/**
 * Singly linked list with head and tail pointers.
 *
 * Each node stores a value and a pointer to the next node. No contiguous
 * memory or resizing, but reaching index i means walking i links.
 *
 *   pushFront / pushBack   O(1)
 *   insertAt / removeAt    O(n)
 *   indexOf                O(n)
 *   reverse                O(n) time, O(1) extra space
 *
 * Run: node linked_list.js
 */
class ListNode {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;
  }
}

class LinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.size = 0;
  }

  pushFront(value) {
    this.head = new ListNode(value, this.head);
    if (!this.tail) this.tail = this.head;
    this.size++;
  }

  pushBack(value) {
    const node = new ListNode(value);
    if (!this.tail) {
      this.head = this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }
    this.size++;
  }

  insertAt(index, value) {
    if (index < 0 || index > this.size) throw new RangeError(\`index \${index} out of range\`);
    if (index === 0) return this.pushFront(value);
    if (index === this.size) return this.pushBack(value);
    let prev = this.head;
    for (let i = 0; i < index - 1; i++) prev = prev.next;
    prev.next = new ListNode(value, prev.next);
    this.size++;
  }

  removeAt(index) {
    if (index < 0 || index >= this.size) throw new RangeError(\`index \${index} out of range\`);
    let node;
    if (index === 0) {
      node = this.head;
      this.head = node.next;
      if (!this.head) this.tail = null;
    } else {
      let prev = this.head;
      for (let i = 0; i < index - 1; i++) prev = prev.next;
      node = prev.next;
      prev.next = node.next;
      if (node === this.tail) this.tail = prev;
    }
    this.size--;
    return node.value;
  }

  /** Remove the first node holding \`value\`. */
  remove(value) {
    const i = this.indexOf(value);
    if (i === -1) return false;
    this.removeAt(i);
    return true;
  }

  indexOf(value) {
    let node = this.head;
    for (let i = 0; node; i++, node = node.next) {
      if (node.value === value) return i;
    }
    return -1;
  }

  reverse() {
    let prev = null;
    let curr = this.head;
    this.tail = this.head;
    while (curr) {
      const next = curr.next;
      curr.next = prev; // flip the pointer
      prev = curr;
      curr = next;
    }
    this.head = prev;
  }

  *[Symbol.iterator]() {
    for (let node = this.head; node; node = node.next) yield node.value;
  }
}

const list = new LinkedList();
for (const v of [1, 2, 3]) list.pushBack(v);
list.pushFront(0);
list.insertAt(2, 9);
console.log(\`list: \${[...list].join(' ')}\`);
console.log(\`removeAt(0): \${list.removeAt(0)}\`);
console.log(\`remove(2): \${list.remove(2)}\`);
console.log(\`indexOf(9): \${list.indexOf(9)}\`);
list.reverse();
console.log(\`reversed: \${[...list].join(' ')}\`);
`,se=`/**
 * Merge sort (top-down).
 *
 * Divide and conquer: split in half, sort each half recursively, then merge
 * the two sorted halves by repeatedly taking the smaller front element.
 *
 *   O(n log n) in every case, space O(n), stable
 *
 * Run: node merge_sort.js
 */
function mergeSort(a) {
  const aux = a.slice(); // one scratch buffer, reused by every merge
  const sort = (lo, hi) => {
    if (hi <= lo) return;
    const mid = (lo + hi) >> 1;
    sort(lo, mid);
    sort(mid + 1, hi);
    for (let k = lo; k <= hi; k++) aux[k] = a[k];
    let i = lo;
    let j = mid + 1;
    for (let k = lo; k <= hi; k++) {
      if (i > mid) a[k] = aux[j++];
      else if (j > hi) a[k] = aux[i++];
      else if (aux[j] < aux[i]) a[k] = aux[j++];
      else a[k] = aux[i++]; // <= keeps equal elements in order (stable)
    }
  };
  sort(0, a.length - 1);
}

const data = [38, 27, 43, 3, 9, 82, 10, 3];
console.log(\`input:  \${data.join(' ')}\`);
mergeSort(data);
console.log(\`sorted: \${data.join(' ')}\`);
`,le=`/**
 * Queue: first in, first out (FIFO), backed by a circular buffer.
 *
 * Items join at the rear and leave from the front. Front and rear indices wrap
 * around instead of shifting elements, so both ends are O(1).
 *
 *   enqueue / dequeue / peek   O(1) amortized
 *
 * Run: node queue.js
 */
class Queue {
  constructor(capacity = 4) {
    this.front = 0;
    this.count = 0;
    this.data = new Array(capacity);
  }

  get size() {
    return this.count;
  }

  isEmpty() {
    return this.count === 0;
  }

  enqueue(value) {
    if (this.count === this.data.length) this.grow();
    this.data[(this.front + this.count) % this.data.length] = value;
    this.count++;
  }

  dequeue() {
    if (this.count === 0) throw new RangeError('dequeue from empty queue');
    const value = this.data[this.front];
    this.data[this.front] = undefined;
    this.front = (this.front + 1) % this.data.length;
    this.count--;
    return value;
  }

  peek() {
    if (this.count === 0) throw new RangeError('peek at empty queue');
    return this.data[this.front];
  }

  grow() {
    const old = this.data;
    const n = old.length;
    this.data = new Array(n * 2);
    for (let i = 0; i < this.count; i++) this.data[i] = old[(this.front + i) % n];
    this.front = 0;
  }
}

const q = new Queue();
for (let v = 1; v <= 5; v++) q.enqueue(v);
console.log(\`peek: \${q.peek()}\`);
console.log(\`dequeue: \${q.dequeue()}\`);
console.log(\`dequeue: \${q.dequeue()}\`);
q.enqueue(6);
q.enqueue(7);
console.log(\`size: \${q.size}\`);
const drained = [];
while (!q.isEmpty()) drained.push(q.dequeue());
console.log(\`drain: \${drained.join(' ')}\`);
`,ce=`/**
 * Quick sort (Lomuto partition, median-of-three pivot).
 *
 * Pick a pivot, partition so smaller values go left and larger go right, then
 * recurse on each side. The pivot lands in its final position after each
 * pass. Median-of-three avoids the O(n^2) worst case on already-sorted input.
 *
 *   average O(n log n), worst O(n^2), space O(log n), not stable
 *
 * Run: node quick_sort.js
 */
function quickSort(a) {
  const swap = (i, j) => {
    [a[i], a[j]] = [a[j], a[i]];
  };
  const partition = (lo, hi) => {
    const mid = (lo + hi) >> 1;
    // order a[lo], a[mid], a[hi]; then use the median as the pivot
    if (a[mid] < a[lo]) swap(mid, lo);
    if (a[hi] < a[lo]) swap(hi, lo);
    if (a[mid] < a[hi]) swap(mid, hi);
    const pivot = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      if (a[j] < pivot) swap(i++, j);
    }
    swap(i, hi);
    return i;
  };
  const sort = (lo, hi) => {
    while (lo < hi) {
      const p = partition(lo, hi);
      // recurse into the smaller side to keep stack depth O(log n)
      if (p - lo < hi - p) {
        sort(lo, p - 1);
        lo = p + 1;
      } else {
        sort(p + 1, hi);
        hi = p - 1;
      }
    }
  };
  sort(0, a.length - 1);
}

const data = [38, 27, 43, 3, 9, 82, 10, 3];
console.log(\`input:  \${data.join(' ')}\`);
quickSort(data);
console.log(\`sorted: \${data.join(' ')}\`);
`,de=`/**
 * Red-black tree (CLRS algorithm, with a shared NIL sentinel).
 *
 * A self-balancing binary search tree. Rules:
 *   1. Every node is red or black.     2. The root is black.
 *   3. A red node has no red children. 4. Every root-to-leaf path has the same
 *                                         number of black nodes (black-height).
 * Recoloring and rotations after insert/delete keep height <= 2 log2(n + 1).
 *
 *   search / insert / delete   O(log n)
 *
 * Run: node red_black_tree.js
 */
class RedBlackTree {
  constructor() {
    this.NIL = { key: NaN, color: 'B' };
    this.NIL.left = this.NIL.right = this.NIL.parent = this.NIL;
    this.root = this.NIL;
  }

  // ---------- search ----------
  contains(key) {
    let node = this.root;
    while (node !== this.NIL) {
      if (key === node.key) return true;
      node = key < node.key ? node.left : node.right;
    }
    return false;
  }

  // ---------- rotations ----------
  leftRotate(x) {
    const y = x.right;
    x.right = y.left;
    if (y.left !== this.NIL) y.left.parent = x;
    y.parent = x.parent;
    if (x.parent === this.NIL) this.root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    y.left = x;
    x.parent = y;
  }

  rightRotate(x) {
    const y = x.left;
    x.left = y.right;
    if (y.right !== this.NIL) y.right.parent = x;
    y.parent = x.parent;
    if (x.parent === this.NIL) this.root = y;
    else if (x === x.parent.right) x.parent.right = y;
    else x.parent.left = y;
    y.right = x;
    x.parent = y;
  }

  // ---------- insert ----------
  insert(key) {
    let parent = this.NIL;
    let node = this.root;
    while (node !== this.NIL) {
      parent = node;
      if (key === node.key) return; // no duplicates
      node = key < node.key ? node.left : node.right;
    }
    const z = { key, color: 'R', left: this.NIL, right: this.NIL, parent };
    if (parent === this.NIL) this.root = z;
    else if (key < parent.key) parent.left = z;
    else parent.right = z;
    this.insertFixup(z);
  }

  insertFixup(z) {
    while (z.parent.color === 'R') {
      const g = z.parent.parent;
      if (z.parent === g.left) {
        const uncle = g.right;
        if (uncle.color === 'R') {
          // case 1: recolor
          z.parent.color = uncle.color = 'B';
          g.color = 'R';
          z = g;
        } else {
          if (z === z.parent.right) {
            // case 2: inner child
            z = z.parent;
            this.leftRotate(z);
          }
          z.parent.color = 'B'; // case 3: outer child
          g.color = 'R';
          this.rightRotate(g);
        }
      } else {
        // mirror image
        const uncle = g.left;
        if (uncle.color === 'R') {
          z.parent.color = uncle.color = 'B';
          g.color = 'R';
          z = g;
        } else {
          if (z === z.parent.left) {
            z = z.parent;
            this.rightRotate(z);
          }
          z.parent.color = 'B';
          g.color = 'R';
          this.leftRotate(g);
        }
      }
    }
    this.root.color = 'B';
  }

  // ---------- delete ----------
  transplant(u, v) {
    if (u.parent === this.NIL) this.root = v;
    else if (u === u.parent.left) u.parent.left = v;
    else u.parent.right = v;
    v.parent = u.parent;
  }

  minimum(node) {
    while (node.left !== this.NIL) node = node.left;
    return node;
  }

  delete(key) {
    let z = this.root;
    while (z !== this.NIL && z.key !== key) z = key < z.key ? z.left : z.right;
    if (z === this.NIL) return false;
    let y = z;
    let yColor = y.color;
    let x;
    if (z.left === this.NIL) {
      x = z.right;
      this.transplant(z, z.right);
    } else if (z.right === this.NIL) {
      x = z.left;
      this.transplant(z, z.left);
    } else {
      y = this.minimum(z.right); // in-order successor
      yColor = y.color;
      x = y.right;
      if (y.parent === z) {
        x.parent = y;
      } else {
        this.transplant(y, y.right);
        y.right = z.right;
        y.right.parent = y;
      }
      this.transplant(z, y);
      y.left = z.left;
      y.left.parent = y;
      y.color = z.color;
    }
    if (yColor === 'B') this.deleteFixup(x);
    return true;
  }

  deleteFixup(x) {
    while (x !== this.root && x.color === 'B') {
      if (x === x.parent.left) {
        let w = x.parent.right;
        if (w.color === 'R') {
          // case 1
          w.color = 'B';
          x.parent.color = 'R';
          this.leftRotate(x.parent);
          w = x.parent.right;
        }
        if (w.left.color === 'B' && w.right.color === 'B') {
          // case 2
          w.color = 'R';
          x = x.parent;
        } else {
          if (w.right.color === 'B') {
            // case 3
            w.left.color = 'B';
            w.color = 'R';
            this.rightRotate(w);
            w = x.parent.right;
          }
          w.color = x.parent.color; // case 4
          x.parent.color = 'B';
          w.right.color = 'B';
          this.leftRotate(x.parent);
          x = this.root;
        }
      } else {
        // mirror image
        let w = x.parent.left;
        if (w.color === 'R') {
          w.color = 'B';
          x.parent.color = 'R';
          this.rightRotate(x.parent);
          w = x.parent.left;
        }
        if (w.right.color === 'B' && w.left.color === 'B') {
          w.color = 'R';
          x = x.parent;
        } else {
          if (w.left.color === 'B') {
            w.right.color = 'B';
            w.color = 'R';
            this.leftRotate(w);
            w = x.parent.left;
          }
          w.color = x.parent.color;
          x.parent.color = 'B';
          w.left.color = 'B';
          this.rightRotate(x.parent);
          x = this.root;
        }
      }
    }
    x.color = 'B';
  }

  // ---------- helpers ----------
  inOrder() {
    const out = [];
    const walk = (n) => {
      if (n === this.NIL) return;
      walk(n.left);
      out.push(n.key);
      walk(n.right);
    };
    walk(this.root);
    return out;
  }

  /** Black-height, or -1 if any red-black rule is broken. */
  blackHeight() {
    const check = (n) => {
      if (n === this.NIL) return 0;
      if (n.color === 'R' && (n.left.color === 'R' || n.right.color === 'R')) return -1;
      const lh = check(n.left);
      const rh = check(n.right);
      if (lh === -1 || rh === -1 || lh !== rh) return -1;
      return lh + (n.color === 'B' ? 1 : 0);
    };
    return this.root.color === 'B' ? check(this.root) : -1;
  }
}

const t = new RedBlackTree();
for (let k = 1; k <= 10; k++) t.insert(k);
console.log(\`in-order: \${t.inOrder().join(' ')}\`);
console.log(\`root: \${t.root.key} black-height: \${t.blackHeight()}\`);
for (const k of [4, 1, 7]) t.delete(k);
console.log(\`after deleting 4 1 7: \${t.inOrder().join(' ')}\`);
console.log(\`root: \${t.root.key} black-height: \${t.blackHeight()}\`);
console.log(\`contains(5): \${t.contains(5)} contains(7): \${t.contains(7)}\`);
`,ue=`/**
 * Stack: last in, first out (LIFO), backed by a growable array.
 *
 *   push / pop / peek   O(1) amortized
 *
 * Run: node stack.js
 */
class Stack {
  constructor() {
    this.items = [];
  }

  push(value) {
    this.items.push(value);
  }

  pop() {
    if (this.items.length === 0) throw new RangeError('pop from empty stack (underflow)');
    return this.items.pop();
  }

  peek() {
    if (this.items.length === 0) throw new RangeError('peek at empty stack');
    return this.items[this.items.length - 1];
  }

  isEmpty() {
    return this.items.length === 0;
  }

  get size() {
    return this.items.length;
  }
}

const s = new Stack();
for (const v of [10, 20, 30]) s.push(v);
console.log(\`peek: \${s.peek()}\`);
console.log(\`pop: \${s.pop()}\`);
console.log(\`pop: \${s.pop()}\`);
console.log(\`size: \${s.size}\`);
console.log(\`pop: \${s.pop()}\`);
console.log(\`isEmpty: \${s.isEmpty()}\`);
`,pe=`"""
A* search on a weighted grid.

Like Dijkstra, but ranks cells by f = g + h, where g is the cost so far and h
is the Manhattan distance to the goal. The heuristic never overestimates, so A*
still finds the cheapest path while exploring far fewer cells.

  time O((V + E) log V) worst case, usually much less

Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
Run: python3 a_star.py
"""
import heapq

GRID = [
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
]
DIRS = [(-1, 0), (0, 1), (1, 0), (0, -1)]
COST = {".": 1, "S": 1, "E": 1, "~": 5}


def find(grid, ch):
    for r, row in enumerate(grid):
        c = row.find(ch)
        if c != -1:
            return r, c
    raise ValueError(f"{ch} not in grid")


def a_star(grid, start, goal):
    """Returns (cost, path). cost is -1 and path [] if the goal is unreachable."""
    rows, cols = len(grid), len(grid[0])

    def h(cell):
        return abs(cell[0] - goal[0]) + abs(cell[1] - goal[1])

    g = {start: 0}
    prev = {start: None}
    open_heap = [(h(start), 0, start)]  # (f, g, cell)
    closed = set()
    while open_heap:
        _, cost, cell = heapq.heappop(open_heap)
        if cell in closed:
            continue
        closed.add(cell)
        if cell == goal:
            break
        r, c = cell
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != "#":
                ng = cost + COST[grid[nr][nc]]
                if ng < g.get((nr, nc), float("inf")):
                    g[(nr, nc)] = ng
                    prev[(nr, nc)] = cell
                    heapq.heappush(open_heap, (ng + h((nr, nc)), ng, (nr, nc)))
    if goal not in closed:
        return -1, []
    path, cell = [], goal
    while cell is not None:
        path.append(cell)
        cell = prev[cell]
    return g[goal], path[::-1]


if __name__ == "__main__":
    cost, path = a_star(GRID, find(GRID, "S"), find(GRID, "E"))
    print(f"cost: {cost}")
    for r, row in enumerate(GRID):
        print("".join("*" if (r, c) in path and ch in ".~" else ch for c, ch in enumerate(row)))
`,he=`"""
Breadth-first search on a grid.

Explores outward in rings from the start using a FIFO queue, so the first time
it reaches the goal it has found a path with the fewest steps. Ignores weights.

  time O(V + E), space O(V)

Grid legend: S start, E end, # wall, ~ heavy cell (BFS treats it as normal).
Run: python3 bfs.py
"""
from collections import deque

GRID = [
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
]
DIRS = [(-1, 0), (0, 1), (1, 0), (0, -1)]  # up, right, down, left


def find(grid, ch):
    for r, row in enumerate(grid):
        c = row.find(ch)
        if c != -1:
            return r, c
    raise ValueError(f"{ch} not in grid")


def bfs(grid, start, goal):
    """Returns the shortest path as a list of (row, col), or [] if unreachable."""
    rows, cols = len(grid), len(grid[0])
    prev = {start: None}
    queue = deque([start])
    while queue:
        cell = queue.popleft()
        if cell == goal:
            break
        r, c = cell
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != "#" and (nr, nc) not in prev:
                prev[(nr, nc)] = cell
                queue.append((nr, nc))
    if goal not in prev:
        return []
    path, cell = [], goal
    while cell is not None:
        path.append(cell)
        cell = prev[cell]
    return path[::-1]


if __name__ == "__main__":
    path = bfs(GRID, find(GRID, "S"), find(GRID, "E"))
    print(f"steps: {len(path) - 1}")
    for r, row in enumerate(GRID):
        print("".join("*" if (r, c) in path and ch == "." else ch for c, ch in enumerate(row)))
`,fe=`"""
Binary min-heap stored in an array.

A complete binary tree where every parent is <= its children, so the smallest
value is always at index 0. Children of i are 2i+1 and 2i+2; parent is (i-1)//2.

  peek            O(1)
  push / pop      O(log n)
  heapify (build) O(n)

Run: python3 binary_heap.py
"""


class MinHeap:
    def __init__(self, values=None) -> None:
        self.data = list(values) if values else []
        # Floyd's bottom-up build: sift down every internal node, last first.
        for i in range(len(self.data) // 2 - 1, -1, -1):
            self._sift_down(i)

    def __len__(self) -> int:
        return len(self.data)

    def peek(self):
        if not self.data:
            raise IndexError("peek at empty heap")
        return self.data[0]

    def push(self, value) -> None:
        self.data.append(value)
        self._sift_up(len(self.data) - 1)

    def pop(self):
        if not self.data:
            raise IndexError("pop from empty heap")
        top = self.data[0]
        last = self.data.pop()
        if self.data:
            self.data[0] = last  # move last element to the root...
            self._sift_down(0)   # ...and let it sink
        return top

    def _sift_up(self, i: int) -> None:
        d = self.data
        while i > 0:
            parent = (i - 1) // 2
            if d[i] >= d[parent]:
                break
            d[i], d[parent] = d[parent], d[i]
            i = parent

    def _sift_down(self, i: int) -> None:
        d, n = self.data, len(self.data)
        while True:
            left, right, smallest = 2 * i + 1, 2 * i + 2, i
            if left < n and d[left] < d[smallest]:
                smallest = left
            if right < n and d[right] < d[smallest]:
                smallest = right
            if smallest == i:
                return
            d[i], d[smallest] = d[smallest], d[i]
            i = smallest


if __name__ == "__main__":
    h = MinHeap()
    for v in (5, 3, 8, 1, 9, 2):
        h.push(v)
    print(f"peek: {h.peek()}")
    out = []
    while len(h):
        out.append(h.pop())
    print("extracted:", " ".join(map(str, out)))
    built = MinHeap([9, 4, 7, 1, 8, 2])
    print("heapify:", " ".join(map(str, built.data)))
`,ge=`"""
Bubble sort.

Repeatedly walks the array swapping adjacent out-of-order pairs. After each
pass the largest remaining value has "bubbled" to the end. Stops early if a
pass makes no swaps.

  best O(n) (already sorted), average/worst O(n^2), space O(1), stable

Run: python3 bubble_sort.py
"""


def bubble_sort(a: list) -> None:
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break


if __name__ == "__main__":
    data = [38, 27, 43, 3, 9, 82, 10, 3]
    print("input: ", " ".join(map(str, data)))
    bubble_sort(data)
    print("sorted:", " ".join(map(str, data)))
`,_e=`"""
Circular array (ring buffer) used as a double-ended queue.

A fixed block of memory whose end wraps around to its start. \`head\` marks the
front, and every position is computed modulo the capacity, so adding or
removing at either end never shifts elements. Grows x2 when full.

  push/pop front    O(1)
  push/pop back     O(1)
  get(i)            O(1)   physical index = (head + i) % capacity

Run: python3 circular_array.py
"""


class CircularArray:
    def __init__(self, capacity: int = 4) -> None:
        self._data = [None] * capacity
        self._head = 0
        self._size = 0

    def __len__(self) -> int:
        return self._size

    @property
    def capacity(self) -> int:
        return len(self._data)

    def _grow(self) -> None:
        new_data = [None] * (self.capacity * 2)
        for i in range(self._size):  # unroll into logical order
            new_data[i] = self._data[(self._head + i) % self.capacity]
        self._data = new_data
        self._head = 0

    def push_back(self, value) -> None:
        if self._size == self.capacity:
            self._grow()
        self._data[(self._head + self._size) % self.capacity] = value
        self._size += 1

    def push_front(self, value) -> None:
        if self._size == self.capacity:
            self._grow()
        self._head = (self._head - 1) % self.capacity
        self._data[self._head] = value
        self._size += 1

    def pop_front(self):
        if self._size == 0:
            raise IndexError("pop from empty buffer")
        value = self._data[self._head]
        self._data[self._head] = None
        self._head = (self._head + 1) % self.capacity
        self._size -= 1
        return value

    def pop_back(self):
        if self._size == 0:
            raise IndexError("pop from empty buffer")
        idx = (self._head + self._size - 1) % self.capacity
        value = self._data[idx]
        self._data[idx] = None
        self._size -= 1
        return value

    def get(self, i: int):
        if not 0 <= i < self._size:
            raise IndexError(f"index {i} out of range")
        return self._data[(self._head + i) % self.capacity]

    def __iter__(self):
        for i in range(self._size):
            yield self.get(i)


if __name__ == "__main__":
    ring = CircularArray(4)
    for v in (1, 2, 3):
        ring.push_back(v)
    ring.push_front(0)
    ring.push_back(4)  # full -> grows to 8
    print("contents:", " ".join(str(x) for x in ring))
    print(f"capacity: {ring.capacity}")
    print(f"pop_front: {ring.pop_front()}")
    print(f"pop_back: {ring.pop_back()}")
    print(f"get(1): {ring.get(1)}")
    print(f"size: {len(ring)}")
`,me=`"""
Circular singly linked list, tracked by a single tail pointer.

The last node points back to the first instead of to None, so head is just
tail.next and both ends are reachable in O(1).

  insert_front / insert_back   O(1)
  delete_front                 O(1)
  delete_back                  O(n)  (must find the node before tail)
  rotate                       O(1)

Includes the Josephus problem: n people in a circle, every k-th is eliminated.

Run: python3 circular_linked_list.py
"""
from __future__ import annotations


class Node:
    __slots__ = ("value", "next")

    def __init__(self, value) -> None:
        self.value = value
        self.next: Node = self


class CircularLinkedList:
    def __init__(self) -> None:
        self.tail: Node | None = None
        self.size = 0

    def insert_front(self, value) -> None:
        node = Node(value)
        if self.tail is None:
            self.tail = node
        else:
            node.next = self.tail.next
            self.tail.next = node
        self.size += 1

    def insert_back(self, value) -> None:
        self.insert_front(value)
        self.tail = self.tail.next  # the new front becomes the tail

    def delete_front(self):
        if self.tail is None:
            raise IndexError("delete from empty list")
        head = self.tail.next
        if head is self.tail:
            self.tail = None
        else:
            self.tail.next = head.next
        self.size -= 1
        return head.value

    def delete_back(self):
        if self.tail is None:
            raise IndexError("delete from empty list")
        old = self.tail
        if old.next is old:
            self.tail = None
        else:
            prev = old.next
            while prev.next is not old:  # walk around to the node before tail
                prev = prev.next
            prev.next = old.next
            self.tail = prev
        self.size -= 1
        return old.value

    def rotate(self) -> None:
        """Move the head to the back."""
        if self.tail is not None:
            self.tail = self.tail.next

    def __iter__(self):
        if self.tail is None:
            return
        node = self.tail.next
        while True:  # do ... while (node != head)
            yield node.value
            node = node.next
            if node is self.tail.next:
                break


def josephus(n: int, k: int) -> tuple[list[int], int]:
    """Return (elimination order, survivor) for people 1..n, every k-th out."""
    circle = CircularLinkedList()
    for i in range(1, n + 1):
        circle.insert_back(i)
    order = []
    prev = circle.tail
    while circle.size > 1:
        for _ in range(k - 1):
            prev = prev.next
        victim = prev.next
        prev.next = victim.next  # unlink
        if victim is circle.tail:
            circle.tail = prev
        circle.size -= 1
        order.append(victim.value)
    return order, circle.tail.value


if __name__ == "__main__":
    c = CircularLinkedList()
    for v in range(1, 6):
        c.insert_back(v)
    c.insert_front(0)
    print("list:", " ".join(str(x) for x in c))
    c.rotate()
    print("rotated:", " ".join(str(x) for x in c))
    print(f"delete_front: {c.delete_front()}")
    print(f"delete_back: {c.delete_back()}")
    print("list:", " ".join(str(x) for x in c))
    order, survivor = josephus(7, 3)
    print(f"josephus(7,3) order: {' '.join(map(str, order))} survivor: {survivor}")
`,ve=`"""
Depth-first search on a grid (iterative, with an explicit stack).

Dives as deep as possible along one branch before backtracking. It finds *a*
path, but usually not the shortest one.

  time O(V + E), space O(V)

Grid legend: S start, E end, # wall.
Run: python3 dfs.py
"""

GRID = [
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
]
DIRS = [(-1, 0), (0, 1), (1, 0), (0, -1)]  # up, right, down, left


def find(grid, ch):
    for r, row in enumerate(grid):
        c = row.find(ch)
        if c != -1:
            return r, c
    raise ValueError(f"{ch} not in grid")


def dfs(grid, start, goal):
    rows, cols = len(grid), len(grid[0])
    prev = {start: None}
    seen = set()
    stack = [start]
    while stack:
        cell = stack.pop()
        if cell in seen:
            continue
        seen.add(cell)
        if cell == goal:
            break
        r, c = cell
        # push in reverse so "up" is explored first
        for dr, dc in reversed(DIRS):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != "#" and (nr, nc) not in seen:
                prev[(nr, nc)] = cell
                stack.append((nr, nc))
    if goal not in seen:
        return []
    path, cell = [], goal
    while cell is not None:
        path.append(cell)
        cell = prev[cell]
    return path[::-1]


if __name__ == "__main__":
    path = dfs(GRID, find(GRID, "S"), find(GRID, "E"))
    print(f"found: {str(bool(path)).lower()} steps: {len(path) - 1}")
    for r, row in enumerate(GRID):
        print("".join("*" if (r, c) in path and ch == "." else ch for c, ch in enumerate(row)))
`,ye=`"""
Dijkstra's shortest path on a weighted grid.

Always expands the unvisited cell with the lowest total cost so far (min-heap).
Finds the cheapest path when all weights are non-negative.

  time O((V + E) log V), space O(V)

Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
Run: python3 dijkstra.py
"""
import heapq

GRID = [
    "S...#....",
    ".##.#.##.",
    ".#..~..#.",
    ".#.##~.#.",
    "...#..~.E",
]
DIRS = [(-1, 0), (0, 1), (1, 0), (0, -1)]
COST = {".": 1, "S": 1, "E": 1, "~": 5}


def find(grid, ch):
    for r, row in enumerate(grid):
        c = row.find(ch)
        if c != -1:
            return r, c
    raise ValueError(f"{ch} not in grid")


def dijkstra(grid, start, goal):
    """Returns (cost, path). cost is -1 and path [] if the goal is unreachable."""
    rows, cols = len(grid), len(grid[0])
    dist = {start: 0}
    prev = {start: None}
    pq = [(0, start)]
    done = set()
    while pq:
        d, cell = heapq.heappop(pq)
        if cell in done:
            continue  # stale queue entry
        done.add(cell)
        if cell == goal:
            break
        r, c = cell
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != "#":
                nd = d + COST[grid[nr][nc]]
                if nd < dist.get((nr, nc), float("inf")):
                    dist[(nr, nc)] = nd
                    prev[(nr, nc)] = cell
                    heapq.heappush(pq, (nd, (nr, nc)))
    if goal not in done:
        return -1, []
    path, cell = [], goal
    while cell is not None:
        path.append(cell)
        cell = prev[cell]
    return dist[goal], path[::-1]


if __name__ == "__main__":
    cost, path = dijkstra(GRID, find(GRID, "S"), find(GRID, "E"))
    print(f"cost: {cost}")
    for r, row in enumerate(GRID):
        print("".join("*" if (r, c) in path and ch in ".~" else ch for c, ch in enumerate(row)))
`,be=`"""
Dynamic array (like Python's list, Java's ArrayList, C++'s vector).

Elements live in one contiguous block with spare capacity. When it fills up we
allocate a block twice as big and copy everything over, so append is O(1)
amortized. When it drops to 1/4 full we halve the capacity to save memory.

  get / set        O(1)
  append / pop     O(1) amortized
  insert / remove  O(n)   (elements after i must shift)

Run: python3 dynamic_array.py
"""


class DynamicArray:
    def __init__(self, capacity: int = 4) -> None:
        self._data = [None] * capacity
        self._size = 0

    def __len__(self) -> int:
        return self._size

    @property
    def capacity(self) -> int:
        return len(self._data)

    def _resize(self, new_capacity: int) -> None:
        new_data = [None] * new_capacity
        for i in range(self._size):  # O(n) copy
            new_data[i] = self._data[i]
        self._data = new_data

    def _check(self, i: int) -> None:
        if not 0 <= i < self._size:
            raise IndexError(f"index {i} out of range")

    def get(self, i: int):
        self._check(i)
        return self._data[i]

    def set(self, i: int, value) -> None:
        self._check(i)
        self._data[i] = value

    def append(self, value) -> None:
        if self._size == self.capacity:
            self._resize(self.capacity * 2)
        self._data[self._size] = value
        self._size += 1

    def insert(self, i: int, value) -> None:
        if not 0 <= i <= self._size:
            raise IndexError(f"index {i} out of range")
        if self._size == self.capacity:
            self._resize(self.capacity * 2)
        for k in range(self._size, i, -1):  # shift right
            self._data[k] = self._data[k - 1]
        self._data[i] = value
        self._size += 1

    def remove(self, i: int):
        self._check(i)
        value = self._data[i]
        for k in range(i, self._size - 1):  # shift left
            self._data[k] = self._data[k + 1]
        self._size -= 1
        self._data[self._size] = None
        self._maybe_shrink()
        return value

    def pop(self):
        if self._size == 0:
            raise IndexError("pop from empty array")
        self._size -= 1
        value = self._data[self._size]
        self._data[self._size] = None
        self._maybe_shrink()
        return value

    def _maybe_shrink(self) -> None:
        if self._size > 0 and self._size <= self.capacity // 4 and self.capacity > 4:
            self._resize(self.capacity // 2)

    def __iter__(self):
        for i in range(self._size):
            yield self._data[i]


if __name__ == "__main__":
    arr = DynamicArray()
    for i in range(9):
        arr.append(i * i)
    print(f"size: {len(arr)} capacity: {arr.capacity}")
    print(f"get(3): {arr.get(3)}")
    arr.insert(0, 100)
    print(f"remove(4): {arr.remove(4)}")
    print("contents:", " ".join(str(x) for x in arr))
    while len(arr) > 2:
        arr.pop()
    print(f"size: {len(arr)} capacity: {arr.capacity}")
`,ke=`"""
Heap sort.

Phase 1 rearranges the array into a max-heap in place (largest at index 0).
Phase 2 repeatedly swaps the root to the end, shrinks the heap by one, and
sifts the new root down.

  O(n log n) in every case, space O(1), not stable

Run: python3 heap_sort.py
"""


def sift_down(a: list, i: int, size: int) -> None:
    while True:
        left, right, largest = 2 * i + 1, 2 * i + 2, i
        if left < size and a[left] > a[largest]:
            largest = left
        if right < size and a[right] > a[largest]:
            largest = right
        if largest == i:
            return
        a[i], a[largest] = a[largest], a[i]
        i = largest


def heap_sort(a: list) -> None:
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):  # build max-heap
        sift_down(a, i, n)
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]  # move max to its final place
        sift_down(a, 0, end)


if __name__ == "__main__":
    data = [38, 27, 43, 3, 9, 82, 10, 3]
    print("input: ", " ".join(map(str, data)))
    heap_sort(data)
    print("sorted:", " ".join(map(str, data)))
`,we=`"""
Huffman coding.

Builds an optimal prefix-free code: frequent symbols get short codes, rare ones
long codes. Start with one leaf per symbol in a min-priority queue keyed by
frequency, then repeatedly merge the two lightest trees until one remains.
Left edges are 0, right edges are 1.

Ties are broken by creation order (leaves sorted by frequency, then symbol),
so the output is deterministic.

  build O(n log n) for n distinct symbols

Run: python3 huffman.py
"""
from __future__ import annotations

import heapq
from collections import Counter


class Node:
    def __init__(self, weight: int, symbol: str | None = None,
                 left: Node | None = None, right: Node | None = None) -> None:
        self.weight, self.symbol, self.left, self.right = weight, symbol, left, right


def build_tree(text: str) -> Node | None:
    freq = Counter(text)
    leaves = sorted(freq.items(), key=lambda kv: (kv[1], kv[0]))
    heap = []
    order = 0
    for sym, w in leaves:
        heapq.heappush(heap, (w, order, Node(w, sym)))
        order += 1
    if not heap:
        return None
    while len(heap) > 1:
        w1, _, a = heapq.heappop(heap)
        w2, _, b = heapq.heappop(heap)
        heapq.heappush(heap, (w1 + w2, order, Node(w1 + w2, None, a, b)))
        order += 1
    return heap[0][2]


def build_codes(root: Node | None) -> dict[str, str]:
    codes: dict[str, str] = {}
    if root is None:
        return codes
    if root.symbol is not None:  # only one distinct symbol
        codes[root.symbol] = "0"
        return codes

    def walk(node: Node, prefix: str) -> None:
        if node.symbol is not None:
            codes[node.symbol] = prefix
        else:
            walk(node.left, prefix + "0")
            walk(node.right, prefix + "1")

    walk(root, "")
    return codes


def encode(text: str, codes: dict[str, str]) -> str:
    return "".join(codes[ch] for ch in text)


def decode(bits: str, root: Node) -> str:
    if root.symbol is not None:
        return root.symbol * len(bits)
    out, node = [], root
    for bit in bits:
        node = node.left if bit == "0" else node.right
        if node.symbol is not None:
            out.append(node.symbol)
            node = root
    return "".join(out)


if __name__ == "__main__":
    text = "abracadabra"
    root = build_tree(text)
    codes = build_codes(root)
    for sym in sorted(codes):
        print(f"{sym}: {codes[sym]}")
    bits = encode(text, codes)
    print(f"encoded: {bits}")
    print(f"bits: {len(bits)} (vs {len(text) * 8} as ASCII)")
    print(f"decoded: {decode(bits, root)}")
`,xe=`"""
Insertion sort.

Builds a sorted prefix one element at a time: take the next element and shift
larger elements right until it fits. Like sorting a hand of cards.

  best O(n) (already sorted), average/worst O(n^2), space O(1), stable

Run: python3 insertion_sort.py
"""


def insertion_sort(a: list) -> None:
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]  # shift right
            j -= 1
        a[j + 1] = key


if __name__ == "__main__":
    data = [38, 27, 43, 3, 9, 82, 10, 3]
    print("input: ", " ".join(map(str, data)))
    insertion_sort(data)
    print("sorted:", " ".join(map(str, data)))
`,ze=`"""
Singly linked list with head and tail pointers.

Each node stores a value and a pointer to the next node. No contiguous memory
or resizing, but reaching index i means walking i links.

  push_front / push_back   O(1)
  insert_at / remove_at    O(n)
  index_of                 O(n)
  reverse                  O(n) time, O(1) extra space

Run: python3 linked_list.py
"""
from __future__ import annotations


class Node:
    __slots__ = ("value", "next")

    def __init__(self, value, next: Node | None = None) -> None:
        self.value = value
        self.next = next


class LinkedList:
    def __init__(self) -> None:
        self.head: Node | None = None
        self.tail: Node | None = None
        self.size = 0

    def push_front(self, value) -> None:
        self.head = Node(value, self.head)
        if self.tail is None:
            self.tail = self.head
        self.size += 1

    def push_back(self, value) -> None:
        node = Node(value)
        if self.tail is None:
            self.head = self.tail = node
        else:
            self.tail.next = node
            self.tail = node
        self.size += 1

    def insert_at(self, index: int, value) -> None:
        if not 0 <= index <= self.size:
            raise IndexError(f"index {index} out of range")
        if index == 0:
            return self.push_front(value)
        if index == self.size:
            return self.push_back(value)
        prev = self.head
        for _ in range(index - 1):
            prev = prev.next
        prev.next = Node(value, prev.next)
        self.size += 1

    def remove_at(self, index: int):
        if not 0 <= index < self.size:
            raise IndexError(f"index {index} out of range")
        if index == 0:
            node = self.head
            self.head = node.next
            if self.head is None:
                self.tail = None
        else:
            prev = self.head
            for _ in range(index - 1):
                prev = prev.next
            node = prev.next
            prev.next = node.next
            if node is self.tail:
                self.tail = prev
        self.size -= 1
        return node.value

    def remove(self, value) -> bool:
        """Remove the first node holding \`value\`."""
        i = self.index_of(value)
        if i == -1:
            return False
        self.remove_at(i)
        return True

    def index_of(self, value) -> int:
        node, i = self.head, 0
        while node is not None:
            if node.value == value:
                return i
            node, i = node.next, i + 1
        return -1

    def reverse(self) -> None:
        prev, curr = None, self.head
        self.tail = self.head
        while curr is not None:
            nxt = curr.next
            curr.next = prev  # flip the pointer
            prev, curr = curr, nxt
        self.head = prev

    def __iter__(self):
        node = self.head
        while node is not None:
            yield node.value
            node = node.next


if __name__ == "__main__":
    lst = LinkedList()
    for v in (1, 2, 3):
        lst.push_back(v)
    lst.push_front(0)
    lst.insert_at(2, 9)
    print("list:", " ".join(str(x) for x in lst))
    print(f"remove_at(0): {lst.remove_at(0)}")
    print(f"remove(2): {str(lst.remove(2)).lower()}")
    print(f"index_of(9): {lst.index_of(9)}")
    lst.reverse()
    print("reversed:", " ".join(str(x) for x in lst))
`,Re=`"""
Merge sort (top-down).

Divide and conquer: split in half, sort each half recursively, then merge the
two sorted halves by repeatedly taking the smaller front element.

  O(n log n) in every case, space O(n), stable

Run: python3 merge_sort.py
"""


def merge_sort(a: list) -> None:
    aux = a[:]  # one scratch buffer, reused by every merge

    def sort(lo: int, hi: int) -> None:
        if hi <= lo:
            return
        mid = (lo + hi) // 2
        sort(lo, mid)
        sort(mid + 1, hi)
        aux[lo:hi + 1] = a[lo:hi + 1]
        i, j = lo, mid + 1
        for k in range(lo, hi + 1):
            if i > mid:
                a[k] = aux[j]; j += 1
            elif j > hi:
                a[k] = aux[i]; i += 1
            elif aux[j] < aux[i]:
                a[k] = aux[j]; j += 1
            else:  # <= keeps equal elements in order (stable)
                a[k] = aux[i]; i += 1

    sort(0, len(a) - 1)


if __name__ == "__main__":
    data = [38, 27, 43, 3, 9, 82, 10, 3]
    print("input: ", " ".join(map(str, data)))
    merge_sort(data)
    print("sorted:", " ".join(map(str, data)))
`,Se=`"""
Queue: first in, first out (FIFO), backed by a circular buffer.

Items join at the rear and leave from the front. Front and rear indices wrap
around instead of shifting elements, so both ends are O(1).

  enqueue / dequeue / peek   O(1) amortized

Run: python3 queue.py
"""


class Queue:
    def __init__(self, capacity: int = 4) -> None:
        self._data = [None] * capacity
        self._front = 0
        self._size = 0

    def __len__(self) -> int:
        return self._size

    def is_empty(self) -> bool:
        return self._size == 0

    def enqueue(self, value) -> None:
        if self._size == len(self._data):
            self._grow()
        rear = (self._front + self._size) % len(self._data)
        self._data[rear] = value
        self._size += 1

    def dequeue(self):
        if self._size == 0:
            raise IndexError("dequeue from empty queue")
        value = self._data[self._front]
        self._data[self._front] = None
        self._front = (self._front + 1) % len(self._data)
        self._size -= 1
        return value

    def peek(self):
        if self._size == 0:
            raise IndexError("peek at empty queue")
        return self._data[self._front]

    def _grow(self) -> None:
        old, n = self._data, len(self._data)
        self._data = [None] * (n * 2)
        for i in range(self._size):
            self._data[i] = old[(self._front + i) % n]
        self._front = 0


if __name__ == "__main__":
    q = Queue()
    for v in range(1, 6):
        q.enqueue(v)
    print(f"peek: {q.peek()}")
    print(f"dequeue: {q.dequeue()}")
    print(f"dequeue: {q.dequeue()}")
    q.enqueue(6)
    q.enqueue(7)
    print(f"size: {len(q)}")
    out = []
    while not q.is_empty():
        out.append(q.dequeue())
    print("drain:", " ".join(map(str, out)))
`,Oe=`"""
Quick sort (Lomuto partition, median-of-three pivot).

Pick a pivot, partition so smaller values go left and larger go right, then
recurse on each side. The pivot lands in its final position after each pass.
Median-of-three avoids the O(n^2) worst case on already-sorted input.

  average O(n log n), worst O(n^2), space O(log n), not stable

Run: python3 quick_sort.py
"""


def quick_sort(a: list) -> None:
    def partition(lo: int, hi: int) -> int:
        mid = (lo + hi) // 2
        # order a[lo], a[mid], a[hi]; then use the median as the pivot
        if a[mid] < a[lo]:
            a[mid], a[lo] = a[lo], a[mid]
        if a[hi] < a[lo]:
            a[hi], a[lo] = a[lo], a[hi]
        if a[mid] < a[hi]:
            a[mid], a[hi] = a[hi], a[mid]
        pivot = a[hi]
        i = lo
        for j in range(lo, hi):
            if a[j] < pivot:
                a[i], a[j] = a[j], a[i]
                i += 1
        a[i], a[hi] = a[hi], a[i]
        return i

    def sort(lo: int, hi: int) -> None:
        while lo < hi:
            p = partition(lo, hi)
            # recurse into the smaller side to keep stack depth O(log n)
            if p - lo < hi - p:
                sort(lo, p - 1)
                lo = p + 1
            else:
                sort(p + 1, hi)
                hi = p - 1

    sort(0, len(a) - 1)


if __name__ == "__main__":
    data = [38, 27, 43, 3, 9, 82, 10, 3]
    print("input: ", " ".join(map(str, data)))
    quick_sort(data)
    print("sorted:", " ".join(map(str, data)))
`,Le=`"""
Red-black tree (CLRS algorithm, with a shared NIL sentinel).

A self-balancing binary search tree. Rules:
  1. Every node is red or black.     2. The root is black.
  3. A red node has no red children. 4. Every root-to-leaf path has the same
                                        number of black nodes (black-height).
Recoloring and rotations after insert/delete keep height <= 2 log2(n + 1).

  search / insert / delete   O(log n)

Run: python3 red_black_tree.py
"""
from __future__ import annotations

RED, BLACK = "R", "B"


class Node:
    __slots__ = ("key", "color", "left", "right", "parent")

    def __init__(self, key, color, nil: Node | None = None) -> None:
        self.key = key
        self.color = color
        self.left = self.right = self.parent = nil


class RedBlackTree:
    def __init__(self) -> None:
        self.NIL = Node(None, BLACK)
        self.root = self.NIL

    # ---------- search ----------
    def contains(self, key) -> bool:
        node = self.root
        while node is not self.NIL:
            if key == node.key:
                return True
            node = node.left if key < node.key else node.right
        return False

    # ---------- rotations ----------
    def _left_rotate(self, x: Node) -> None:
        y = x.right
        x.right = y.left
        if y.left is not self.NIL:
            y.left.parent = x
        y.parent = x.parent
        if x.parent is self.NIL:
            self.root = y
        elif x is x.parent.left:
            x.parent.left = y
        else:
            x.parent.right = y
        y.left = x
        x.parent = y

    def _right_rotate(self, x: Node) -> None:
        y = x.left
        x.left = y.right
        if y.right is not self.NIL:
            y.right.parent = x
        y.parent = x.parent
        if x.parent is self.NIL:
            self.root = y
        elif x is x.parent.right:
            x.parent.right = y
        else:
            x.parent.left = y
        y.right = x
        x.parent = y

    # ---------- insert ----------
    def insert(self, key) -> None:
        parent, node = self.NIL, self.root
        while node is not self.NIL:
            parent = node
            if key == node.key:
                return  # no duplicates
            node = node.left if key < node.key else node.right
        z = Node(key, RED, self.NIL)
        z.parent = parent
        if parent is self.NIL:
            self.root = z
        elif key < parent.key:
            parent.left = z
        else:
            parent.right = z
        self._insert_fixup(z)

    def _insert_fixup(self, z: Node) -> None:
        while z.parent.color == RED:
            g = z.parent.parent
            if z.parent is g.left:
                uncle = g.right
                if uncle.color == RED:          # case 1: recolor
                    z.parent.color = uncle.color = BLACK
                    g.color = RED
                    z = g
                else:
                    if z is z.parent.right:     # case 2: inner child
                        z = z.parent
                        self._left_rotate(z)
                    z.parent.color = BLACK      # case 3: outer child
                    g.color = RED
                    self._right_rotate(g)
            else:  # mirror image
                uncle = g.left
                if uncle.color == RED:
                    z.parent.color = uncle.color = BLACK
                    g.color = RED
                    z = g
                else:
                    if z is z.parent.left:
                        z = z.parent
                        self._right_rotate(z)
                    z.parent.color = BLACK
                    g.color = RED
                    self._left_rotate(g)
        self.root.color = BLACK

    # ---------- delete ----------
    def _transplant(self, u: Node, v: Node) -> None:
        if u.parent is self.NIL:
            self.root = v
        elif u is u.parent.left:
            u.parent.left = v
        else:
            u.parent.right = v
        v.parent = u.parent

    def _minimum(self, node: Node) -> Node:
        while node.left is not self.NIL:
            node = node.left
        return node

    def delete(self, key) -> bool:
        z = self.root
        while z is not self.NIL and z.key != key:
            z = z.left if key < z.key else z.right
        if z is self.NIL:
            return False
        y, y_color = z, z.color
        if z.left is self.NIL:
            x = z.right
            self._transplant(z, z.right)
        elif z.right is self.NIL:
            x = z.left
            self._transplant(z, z.left)
        else:
            y = self._minimum(z.right)  # in-order successor
            y_color = y.color
            x = y.right
            if y.parent is z:
                x.parent = y
            else:
                self._transplant(y, y.right)
                y.right = z.right
                y.right.parent = y
            self._transplant(z, y)
            y.left = z.left
            y.left.parent = y
            y.color = z.color
        if y_color == BLACK:
            self._delete_fixup(x)
        return True

    def _delete_fixup(self, x: Node) -> None:
        while x is not self.root and x.color == BLACK:
            if x is x.parent.left:
                w = x.parent.right
                if w.color == RED:                                   # case 1
                    w.color, x.parent.color = BLACK, RED
                    self._left_rotate(x.parent)
                    w = x.parent.right
                if w.left.color == BLACK and w.right.color == BLACK:  # case 2
                    w.color = RED
                    x = x.parent
                else:
                    if w.right.color == BLACK:                       # case 3
                        w.left.color, w.color = BLACK, RED
                        self._right_rotate(w)
                        w = x.parent.right
                    w.color = x.parent.color                         # case 4
                    x.parent.color = w.right.color = BLACK
                    self._left_rotate(x.parent)
                    x = self.root
            else:  # mirror image
                w = x.parent.left
                if w.color == RED:
                    w.color, x.parent.color = BLACK, RED
                    self._right_rotate(x.parent)
                    w = x.parent.left
                if w.right.color == BLACK and w.left.color == BLACK:
                    w.color = RED
                    x = x.parent
                else:
                    if w.left.color == BLACK:
                        w.right.color, w.color = BLACK, RED
                        self._left_rotate(w)
                        w = x.parent.left
                    w.color = x.parent.color
                    x.parent.color = w.left.color = BLACK
                    self._right_rotate(x.parent)
                    x = self.root
        x.color = BLACK

    # ---------- helpers ----------
    def in_order(self) -> list:
        out = []

        def walk(n: Node) -> None:
            if n is not self.NIL:
                walk(n.left)
                out.append(n.key)
                walk(n.right)

        walk(self.root)
        return out

    def black_height(self) -> int:
        """Returns the black-height, or -1 if any red-black rule is broken."""

        def check(n: Node) -> int:
            if n is self.NIL:
                return 0
            if n.color == RED and (n.left.color == RED or n.right.color == RED):
                return -1
            lh, rh = check(n.left), check(n.right)
            if lh == -1 or rh == -1 or lh != rh:
                return -1
            return lh + (1 if n.color == BLACK else 0)

        return check(self.root) if self.root.color == BLACK else -1


if __name__ == "__main__":
    t = RedBlackTree()
    for k in range(1, 11):
        t.insert(k)
    print("in-order:", " ".join(map(str, t.in_order())))
    print(f"root: {t.root.key} black-height: {t.black_height()}")
    for k in (4, 1, 7):
        t.delete(k)
    print("after deleting 4 1 7:", " ".join(map(str, t.in_order())))
    print(f"root: {t.root.key} black-height: {t.black_height()}")
    print(f"contains(5): {str(t.contains(5)).lower()} contains(7): {str(t.contains(7)).lower()}")
`,Ne=`"""
Stack: last in, first out (LIFO), backed by a growable array.

  push / pop / peek   O(1) amortized

Run: python3 stack.py
"""


class Stack:
    def __init__(self) -> None:
        self._items: list = []

    def push(self, value) -> None:
        self._items.append(value)

    def pop(self):
        if not self._items:
            raise IndexError("pop from empty stack (underflow)")
        return self._items.pop()

    def peek(self):
        if not self._items:
            raise IndexError("peek at empty stack")
        return self._items[-1]

    def is_empty(self) -> bool:
        return not self._items

    def __len__(self) -> int:
        return len(self._items)


if __name__ == "__main__":
    s = Stack()
    for v in (10, 20, 30):
        s.push(v)
    print(f"peek: {s.peek()}")
    print(f"pop: {s.pop()}")
    print(f"pop: {s.pop()}")
    print(f"size: {len(s)}")
    print(f"pop: {s.pop()}")
    print(f"is_empty: {str(s.is_empty()).lower()}")
`,qe=`/**
 * A* search on a weighted grid.
 *
 * Like Dijkstra, but ranks cells by f = g + h, where g is the cost so far and
 * h is the Manhattan distance to the goal. The heuristic never overestimates,
 * so A* still finds the cheapest path while exploring far fewer cells.
 *
 *   time O((V + E) log V) worst case, usually much less
 *
 * Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
 * Run: npx tsx a_star.ts
 */

const GRID = [
  'S...#....',
  '.##.#.##.',
  '.#..~..#.',
  '.#.##~.#.',
  '...#..~.E',
];
const DIRS: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up, right, down, left
type Cell = [number, number];
const key = (r: number, c: number): number => r * 1000 + c;

function find(grid: string[], ch: string): Cell {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
  throw new Error(\`\${ch} not in grid\`);
}

function buildPath(prev: Map<number, Cell | null>, goal: Cell): Cell[] {
  const path: Cell[] = [];
  let cell: Cell | null = goal;
  while (cell) {
    path.push(cell);
    cell = prev.get(key(cell[0], cell[1])) || null;
  }
  return path.reverse();
}

function draw(grid: string[], path: Cell[], marks: string): void {
  const on = new Set(path.map(([r, c]) => key(r, c)));
  grid.forEach((row, r) => {
    console.log([...row].map((ch, c) => (on.has(key(r, c)) && marks.includes(ch) ? '*' : ch)).join(''));
  });
}
const COST: Record<string, number> = { '.': 1, S: 1, E: 1, '~': 5 };

/** Minimal binary min-heap ordered by a comparison function. */
class PriorityQueue<T> {
  private d: T[] = [];
  constructor(private less: (a: T, b: T) => boolean) {}
  get size(): number {
    return this.d.length;
  }
  push(x: T): void {
    const d = this.d;
    d.push(x);
    let i = d.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(d[i], d[p])) break;
      [d[i], d[p]] = [d[p], d[i]];
      i = p;
    }
  }
  pop(): T {
    const d = this.d;
    const top = d[0];
    const last = d.pop() as T;
    if (d.length > 0) {
      d[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < d.length && this.less(d[l], d[m])) m = l;
        if (r < d.length && this.less(d[r], d[m])) m = r;
        if (m === i) break;
        [d[i], d[m]] = [d[m], d[i]];
        i = m;
      }
    }
    return top;
  }
}

/** Lexicographic comparison of number tuples. */
const tupleLess = (a: number[], b: number[]): boolean => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
};

/** Cheapest path; cost is -1 and path [] if the goal is unreachable. */
function aStar(grid: string[], start: Cell, goal: Cell): { cost: number; path: Cell[] } {
  const rows = grid.length;
  const cols = grid[0].length;
  const h = (r: number, c: number): number => Math.abs(r - goal[0]) + Math.abs(c - goal[1]);
  const g = new Map<number, number>([[key(...start), 0]]);
  const prev = new Map<number, Cell | null>([[key(...start), null]]);
  const closed = new Set<number>();
  const open = new PriorityQueue<number[]>(tupleLess); // [f, g, row, col]
  open.push([h(...start), 0, ...start]);
  while (open.size > 0) {
    const [, cost, r, c] = open.pop();
    if (closed.has(key(r, c))) continue;
    closed.add(key(r, c));
    if (r === goal[0] && c === goal[1]) break;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === '#') continue;
      const ng = cost + COST[grid[nr][nc]];
      const known = g.get(key(nr, nc));
      if (known === undefined || ng < known) {
        g.set(key(nr, nc), ng);
        prev.set(key(nr, nc), [r, c]);
        open.push([ng + h(nr, nc), ng, nr, nc]);
      }
    }
  }
  if (!closed.has(key(...goal))) return { cost: -1, path: [] };
  return { cost: g.get(key(...goal))!, path: buildPath(prev, goal) };
}

const { cost, path } = aStar(GRID, find(GRID, 'S'), find(GRID, 'E'));
console.log(\`cost: \${cost}\`);
draw(GRID, path, '.~');

export {};
`,Ce=`/**
 * Breadth-first search on a grid.
 *
 * Explores outward in rings from the start using a FIFO queue, so the first
 * time it reaches the goal it has found a path with the fewest steps.
 * Ignores weights.
 *
 *   time O(V + E), space O(V)
 *
 * Grid legend: S start, E end, # wall, ~ heavy cell (BFS treats it as normal).
 * Run: npx tsx bfs.ts
 */

const GRID = [
  'S...#....',
  '.##.#.##.',
  '.#..~..#.',
  '.#.##~.#.',
  '...#..~.E',
];
const DIRS: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up, right, down, left
type Cell = [number, number];
const key = (r: number, c: number): number => r * 1000 + c;

function find(grid: string[], ch: string): Cell {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
  throw new Error(\`\${ch} not in grid\`);
}

function buildPath(prev: Map<number, Cell | null>, goal: Cell): Cell[] {
  const path: Cell[] = [];
  let cell: Cell | null = goal;
  while (cell) {
    path.push(cell);
    cell = prev.get(key(cell[0], cell[1])) || null;
  }
  return path.reverse();
}

function draw(grid: string[], path: Cell[], marks: string): void {
  const on = new Set(path.map(([r, c]) => key(r, c)));
  grid.forEach((row, r) => {
    console.log([...row].map((ch, c) => (on.has(key(r, c)) && marks.includes(ch) ? '*' : ch)).join(''));
  });
}

/** Shortest path as a list of [row, col], or [] if unreachable. */
function bfs(grid: string[], start: Cell, goal: Cell): Cell[] {
  const rows = grid.length;
  const cols = grid[0].length;
  const prev = new Map<number, Cell | null>([[key(...start), null]]);
  const queue: Cell[] = [start];
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    if (r === goal[0] && c === goal[1]) break;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== '#' && !prev.has(key(nr, nc))) {
        prev.set(key(nr, nc), [r, c]);
        queue.push([nr, nc]);
      }
    }
  }
  return prev.has(key(...goal)) ? buildPath(prev, goal) : [];
}

const path = bfs(GRID, find(GRID, 'S'), find(GRID, 'E'));
console.log(\`steps: \${path.length - 1}\`);
draw(GRID, path, '.');

export {};
`,Te=`/**
 * Binary min-heap stored in an array.
 *
 * A complete binary tree where every parent is <= its children, so the
 * smallest value is always at index 0. Children of i are 2i+1 and 2i+2;
 * the parent is (i-1)/2. Pass a custom \`less\` for other orderings.
 *
 *   peek            O(1)
 *   push / pop      O(log n)
 *   heapify (build) O(n)
 *
 * Run: npx tsx binary_heap.ts
 */

class MinHeap<T> {
  readonly data: T[];

  constructor(values: T[] = [], private less: (a: T, b: T) => boolean = (a, b) => a < b) {
    this.data = values.slice();
    // Floyd's bottom-up build: sift down every internal node, last first.
    for (let i = Math.floor(this.data.length / 2) - 1; i >= 0; i--) this.siftDown(i);
  }

  get size(): number {
    return this.data.length;
  }

  peek(): T {
    if (this.data.length === 0) throw new RangeError('peek at empty heap');
    return this.data[0];
  }

  push(value: T): void {
    this.data.push(value);
    this.siftUp(this.data.length - 1);
  }

  pop(): T {
    if (this.data.length === 0) throw new RangeError('pop from empty heap');
    const top = this.data[0];
    const last = this.data.pop() as T;
    if (this.data.length > 0) {
      this.data[0] = last; // move last element to the root...
      this.siftDown(0); //    ...and let it sink
    }
    return top;
  }

  private siftUp(i: number): void {
    const d = this.data;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.less(d[i], d[parent])) break;
      [d[i], d[parent]] = [d[parent], d[i]];
      i = parent;
    }
  }

  private siftDown(i: number): void {
    const d = this.data;
    const n = d.length;
    for (;;) {
      const left = 2 * i + 1;
      const right = left + 1;
      let smallest = i;
      if (left < n && this.less(d[left], d[smallest])) smallest = left;
      if (right < n && this.less(d[right], d[smallest])) smallest = right;
      if (smallest === i) return;
      [d[i], d[smallest]] = [d[smallest], d[i]];
      i = smallest;
    }
  }
}

const h = new MinHeap<number>();
for (const v of [5, 3, 8, 1, 9, 2]) h.push(v);
console.log(\`peek: \${h.peek()}\`);
const out: number[] = [];
while (h.size > 0) out.push(h.pop());
console.log(\`extracted: \${out.join(' ')}\`);
const built = new MinHeap([9, 4, 7, 1, 8, 2]);
console.log(\`heapify: \${built.data.join(' ')}\`);

export {};
`,je=`/**
 * Bubble sort.
 *
 * Repeatedly walks the array swapping adjacent out-of-order pairs. After each
 * pass the largest remaining value has "bubbled" to the end. Stops early if a
 * pass makes no swaps.
 *
 *   best O(n) (already sorted), average/worst O(n^2), space O(1), stable
 *
 * Run: npx tsx bubble_sort.ts
 */

function bubbleSort(a: number[]): void {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
}

const data = [38, 27, 43, 3, 9, 82, 10, 3];
console.log(\`input:  \${data.join(' ')}\`);
bubbleSort(data);
console.log(\`sorted: \${data.join(' ')}\`);

export {};
`,Ae=`/**
 * Circular array (ring buffer) used as a double-ended queue.
 *
 * A fixed block of memory whose end wraps around to its start. \`head\` marks
 * the front and every position is computed modulo the capacity, so adding or
 * removing at either end never shifts elements. Grows x2 when full.
 *
 *   push/pop front   O(1)
 *   push/pop back    O(1)
 *   get(i)           O(1)   physical index = (head + i) % capacity
 *
 * Run: npx tsx circular_array.ts
 */

class CircularArray<T> {
  private data: (T | undefined)[];
  private head = 0;
  private count = 0;

  constructor(capacity = 4) {
    this.data = new Array<T | undefined>(capacity);
  }

  get size(): number {
    return this.count;
  }

  get capacity(): number {
    return this.data.length;
  }

  private grow(): void {
    const next = new Array<T | undefined>(this.capacity * 2);
    for (let i = 0; i < this.count; i++) next[i] = this.data[(this.head + i) % this.capacity]; // unroll
    this.data = next;
    this.head = 0;
  }

  pushBack(value: T): void {
    if (this.count === this.capacity) this.grow();
    this.data[(this.head + this.count) % this.capacity] = value;
    this.count++;
  }

  pushFront(value: T): void {
    if (this.count === this.capacity) this.grow();
    this.head = (this.head - 1 + this.capacity) % this.capacity;
    this.data[this.head] = value;
    this.count++;
  }

  popFront(): T {
    if (this.count === 0) throw new RangeError('pop from empty buffer');
    const value = this.data[this.head] as T;
    this.data[this.head] = undefined;
    this.head = (this.head + 1) % this.capacity;
    this.count--;
    return value;
  }

  popBack(): T {
    if (this.count === 0) throw new RangeError('pop from empty buffer');
    const idx = (this.head + this.count - 1) % this.capacity;
    const value = this.data[idx] as T;
    this.data[idx] = undefined;
    this.count--;
    return value;
  }

  get(i: number): T {
    if (i < 0 || i >= this.count) throw new RangeError(\`index \${i} out of range\`);
    return this.data[(this.head + i) % this.capacity] as T;
  }

  *[Symbol.iterator](): IterableIterator<T> {
    for (let i = 0; i < this.count; i++) yield this.get(i);
  }
}

const ring = new CircularArray<number>(4);
for (const v of [1, 2, 3]) ring.pushBack(v);
ring.pushFront(0);
ring.pushBack(4); // full -> grows to 8
console.log(\`contents: \${[...ring].join(' ')}\`);
console.log(\`capacity: \${ring.capacity}\`);
console.log(\`popFront: \${ring.popFront()}\`);
console.log(\`popBack: \${ring.popBack()}\`);
console.log(\`get(1): \${ring.get(1)}\`);
console.log(\`size: \${ring.size}\`);

export {};
`,Be=`/**
 * Circular singly linked list, tracked by a single tail pointer.
 *
 * The last node points back to the first instead of to null, so head is just
 * tail.next and both ends are reachable in O(1).
 *
 *   insertFront / insertBack   O(1)
 *   deleteFront                O(1)
 *   deleteBack                 O(n)  (must find the node before tail)
 *   rotate                     O(1)
 *
 * Includes the Josephus problem: n people in a circle, every k-th eliminated.
 *
 * Run: npx tsx circular_linked_list.ts
 */

class CNode<T> {
  next: CNode<T>;
  constructor(public value: T) {
    this.next = this;
  }
}

class CircularLinkedList<T> {
  tail: CNode<T> | null = null;
  size = 0;

  insertFront(value: T): void {
    const node = new CNode(value);
    if (!this.tail) {
      this.tail = node;
    } else {
      node.next = this.tail.next;
      this.tail.next = node;
    }
    this.size++;
  }

  insertBack(value: T): void {
    this.insertFront(value);
    this.tail = this.tail!.next; // the new front becomes the tail
  }

  deleteFront(): T {
    if (!this.tail) throw new RangeError('delete from empty list');
    const head = this.tail.next;
    if (head === this.tail) this.tail = null;
    else this.tail.next = head.next;
    this.size--;
    return head.value;
  }

  deleteBack(): T {
    if (!this.tail) throw new RangeError('delete from empty list');
    const old = this.tail;
    if (old.next === old) {
      this.tail = null;
    } else {
      let prev = old.next;
      while (prev.next !== old) prev = prev.next; // walk around to the node before tail
      prev.next = old.next;
      this.tail = prev;
    }
    this.size--;
    return old.value;
  }

  /** Move the head to the back. */
  rotate(): void {
    if (this.tail) this.tail = this.tail.next;
  }

  *[Symbol.iterator](): IterableIterator<T> {
    if (!this.tail) return;
    let node = this.tail.next;
    do {
      yield node.value;
      node = node.next;
    } while (node !== this.tail.next);
  }
}

/** Elimination order and survivor for people 1..n, every k-th out. */
function josephus(n: number, k: number): { order: number[]; survivor: number } {
  const circle = new CircularLinkedList<number>();
  for (let i = 1; i <= n; i++) circle.insertBack(i);
  const order: number[] = [];
  let prev = circle.tail!;
  while (circle.size > 1) {
    for (let s = 0; s < k - 1; s++) prev = prev.next;
    const victim = prev.next;
    prev.next = victim.next; // unlink
    if (victim === circle.tail) circle.tail = prev;
    circle.size--;
    order.push(victim.value);
  }
  return { order, survivor: circle.tail!.value };
}

const c = new CircularLinkedList<number>();
for (let v = 1; v <= 5; v++) c.insertBack(v);
c.insertFront(0);
console.log(\`list: \${[...c].join(' ')}\`);
c.rotate();
console.log(\`rotated: \${[...c].join(' ')}\`);
console.log(\`deleteFront: \${c.deleteFront()}\`);
console.log(\`deleteBack: \${c.deleteBack()}\`);
console.log(\`list: \${[...c].join(' ')}\`);
const { order, survivor } = josephus(7, 3);
console.log(\`josephus(7,3) order: \${order.join(' ')} survivor: \${survivor}\`);

export {};
`,Ee=`/**
 * Depth-first search on a grid (iterative, with an explicit stack).
 *
 * Dives as deep as possible along one branch before backtracking. It finds
 * *a* path, but usually not the shortest one.
 *
 *   time O(V + E), space O(V)
 *
 * Grid legend: S start, E end, # wall.
 * Run: npx tsx dfs.ts
 */

const GRID = [
  'S...#....',
  '.##.#.##.',
  '.#..~..#.',
  '.#.##~.#.',
  '...#..~.E',
];
const DIRS: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up, right, down, left
type Cell = [number, number];
const key = (r: number, c: number): number => r * 1000 + c;

function find(grid: string[], ch: string): Cell {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
  throw new Error(\`\${ch} not in grid\`);
}

function buildPath(prev: Map<number, Cell | null>, goal: Cell): Cell[] {
  const path: Cell[] = [];
  let cell: Cell | null = goal;
  while (cell) {
    path.push(cell);
    cell = prev.get(key(cell[0], cell[1])) || null;
  }
  return path.reverse();
}

function draw(grid: string[], path: Cell[], marks: string): void {
  const on = new Set(path.map(([r, c]) => key(r, c)));
  grid.forEach((row, r) => {
    console.log([...row].map((ch, c) => (on.has(key(r, c)) && marks.includes(ch) ? '*' : ch)).join(''));
  });
}

function dfs(grid: string[], start: Cell, goal: Cell): Cell[] {
  const rows = grid.length;
  const cols = grid[0].length;
  const prev = new Map<number, Cell | null>([[key(...start), null]]);
  const seen = new Set<number>();
  const stack: Cell[] = [start];
  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    if (seen.has(key(r, c))) continue;
    seen.add(key(r, c));
    if (r === goal[0] && c === goal[1]) break;
    // push in reverse so "up" is explored first
    for (let d = DIRS.length - 1; d >= 0; d--) {
      const nr = r + DIRS[d][0];
      const nc = c + DIRS[d][1];
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== '#' && !seen.has(key(nr, nc))) {
        prev.set(key(nr, nc), [r, c]);
        stack.push([nr, nc]);
      }
    }
  }
  return seen.has(key(...goal)) ? buildPath(prev, goal) : [];
}

const path = dfs(GRID, find(GRID, 'S'), find(GRID, 'E'));
console.log(\`found: \${path.length > 0} steps: \${path.length - 1}\`);
draw(GRID, path, '.');

export {};
`,Fe=`/**
 * Dijkstra's shortest path on a weighted grid.
 *
 * Always expands the unvisited cell with the lowest total cost so far
 * (min-heap). Finds the cheapest path when all weights are non-negative.
 *
 *   time O((V + E) log V), space O(V)
 *
 * Grid legend: S start, E end, # wall, . costs 1 to enter, ~ costs 5 to enter.
 * Run: npx tsx dijkstra.ts
 */

const GRID = [
  'S...#....',
  '.##.#.##.',
  '.#..~..#.',
  '.#.##~.#.',
  '...#..~.E',
];
const DIRS: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up, right, down, left
type Cell = [number, number];
const key = (r: number, c: number): number => r * 1000 + c;

function find(grid: string[], ch: string): Cell {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
  throw new Error(\`\${ch} not in grid\`);
}

function buildPath(prev: Map<number, Cell | null>, goal: Cell): Cell[] {
  const path: Cell[] = [];
  let cell: Cell | null = goal;
  while (cell) {
    path.push(cell);
    cell = prev.get(key(cell[0], cell[1])) || null;
  }
  return path.reverse();
}

function draw(grid: string[], path: Cell[], marks: string): void {
  const on = new Set(path.map(([r, c]) => key(r, c)));
  grid.forEach((row, r) => {
    console.log([...row].map((ch, c) => (on.has(key(r, c)) && marks.includes(ch) ? '*' : ch)).join(''));
  });
}
const COST: Record<string, number> = { '.': 1, S: 1, E: 1, '~': 5 };

/** Minimal binary min-heap ordered by a comparison function. */
class PriorityQueue<T> {
  private d: T[] = [];
  constructor(private less: (a: T, b: T) => boolean) {}
  get size(): number {
    return this.d.length;
  }
  push(x: T): void {
    const d = this.d;
    d.push(x);
    let i = d.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(d[i], d[p])) break;
      [d[i], d[p]] = [d[p], d[i]];
      i = p;
    }
  }
  pop(): T {
    const d = this.d;
    const top = d[0];
    const last = d.pop() as T;
    if (d.length > 0) {
      d[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < d.length && this.less(d[l], d[m])) m = l;
        if (r < d.length && this.less(d[r], d[m])) m = r;
        if (m === i) break;
        [d[i], d[m]] = [d[m], d[i]];
        i = m;
      }
    }
    return top;
  }
}

/** Lexicographic comparison of number tuples. */
const tupleLess = (a: number[], b: number[]): boolean => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
};

/** Cheapest path; cost is -1 and path [] if the goal is unreachable. */
function dijkstra(grid: string[], start: Cell, goal: Cell): { cost: number; path: Cell[] } {
  const rows = grid.length;
  const cols = grid[0].length;
  const dist = new Map<number, number>([[key(...start), 0]]);
  const prev = new Map<number, Cell | null>([[key(...start), null]]);
  const done = new Set<number>();
  const pq = new PriorityQueue<number[]>(tupleLess); // [dist, row, col]
  pq.push([0, ...start]);
  while (pq.size > 0) {
    const [d, r, c] = pq.pop();
    if (done.has(key(r, c))) continue; // stale queue entry
    done.add(key(r, c));
    if (r === goal[0] && c === goal[1]) break;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === '#') continue;
      const nd = d + COST[grid[nr][nc]];
      const known = dist.get(key(nr, nc));
      if (known === undefined || nd < known) {
        dist.set(key(nr, nc), nd);
        prev.set(key(nr, nc), [r, c]);
        pq.push([nd, nr, nc]);
      }
    }
  }
  if (!done.has(key(...goal))) return { cost: -1, path: [] };
  return { cost: dist.get(key(...goal))!, path: buildPath(prev, goal) };
}

const { cost, path } = dijkstra(GRID, find(GRID, 'S'), find(GRID, 'E'));
console.log(\`cost: \${cost}\`);
draw(GRID, path, '.~');

export {};
`,Ie=`/**
 * Dynamic array (like JavaScript's Array, Java's ArrayList, C++'s vector).
 *
 * Elements live in one contiguous block with spare capacity. When it fills up
 * we allocate a block twice as big and copy everything over, so append is
 * O(1) amortized. When it drops to 1/4 full we halve the capacity.
 *
 *   get / set        O(1)
 *   append / pop     O(1) amortized
 *   insert / remove  O(n)   (elements after i must shift)
 *
 * Run: npx tsx dynamic_array.ts
 */

class DynamicArray<T> {
  private data: (T | undefined)[];
  private count = 0;

  constructor(capacity = 4) {
    this.data = new Array<T | undefined>(capacity);
  }

  get size(): number {
    return this.count;
  }

  get capacity(): number {
    return this.data.length;
  }

  private resize(newCapacity: number): void {
    const next = new Array<T | undefined>(newCapacity);
    for (let i = 0; i < this.count; i++) next[i] = this.data[i]; // O(n) copy
    this.data = next;
  }

  private check(i: number): void {
    if (i < 0 || i >= this.count) throw new RangeError(\`index \${i} out of range\`);
  }

  get(i: number): T {
    this.check(i);
    return this.data[i] as T;
  }

  set(i: number, value: T): void {
    this.check(i);
    this.data[i] = value;
  }

  append(value: T): void {
    if (this.count === this.capacity) this.resize(this.capacity * 2);
    this.data[this.count++] = value;
  }

  insert(i: number, value: T): void {
    if (i < 0 || i > this.count) throw new RangeError(\`index \${i} out of range\`);
    if (this.count === this.capacity) this.resize(this.capacity * 2);
    for (let k = this.count; k > i; k--) this.data[k] = this.data[k - 1]; // shift right
    this.data[i] = value;
    this.count++;
  }

  remove(i: number): T {
    this.check(i);
    const value = this.data[i] as T;
    for (let k = i; k < this.count - 1; k++) this.data[k] = this.data[k + 1]; // shift left
    this.data[--this.count] = undefined;
    this.maybeShrink();
    return value;
  }

  pop(): T {
    if (this.count === 0) throw new RangeError('pop from empty array');
    const value = this.data[--this.count] as T;
    this.data[this.count] = undefined;
    this.maybeShrink();
    return value;
  }

  private maybeShrink(): void {
    if (this.count > 0 && this.count <= Math.floor(this.capacity / 4) && this.capacity > 4) {
      this.resize(Math.floor(this.capacity / 2));
    }
  }

  *[Symbol.iterator](): IterableIterator<T> {
    for (let i = 0; i < this.count; i++) yield this.data[i] as T;
  }
}

const arr = new DynamicArray<number>();
for (let i = 0; i < 9; i++) arr.append(i * i);
console.log(\`size: \${arr.size} capacity: \${arr.capacity}\`);
console.log(\`get(3): \${arr.get(3)}\`);
arr.insert(0, 100);
console.log(\`remove(4): \${arr.remove(4)}\`);
console.log(\`contents: \${[...arr].join(' ')}\`);
while (arr.size > 2) arr.pop();
console.log(\`size: \${arr.size} capacity: \${arr.capacity}\`);

export {};
`,De=`/**
 * Heap sort.
 *
 * Phase 1 rearranges the array into a max-heap in place (largest at index 0).
 * Phase 2 repeatedly swaps the root to the end, shrinks the heap by one, and
 * sifts the new root down.
 *
 *   O(n log n) in every case, space O(1), not stable
 *
 * Run: npx tsx heap_sort.ts
 */

function siftDown(a: number[], i: number, size: number): void {
  for (;;) {
    const left = 2 * i + 1;
    const right = left + 1;
    let largest = i;
    if (left < size && a[left] > a[largest]) largest = left;
    if (right < size && a[right] > a[largest]) largest = right;
    if (largest === i) return;
    [a[i], a[largest]] = [a[largest], a[i]];
    i = largest;
  }
}

function heapSort(a: number[]): void {
  const n = a.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(a, i, n); // build max-heap
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]]; // move max to its final place
    siftDown(a, 0, end);
  }
}

const data = [38, 27, 43, 3, 9, 82, 10, 3];
console.log(\`input:  \${data.join(' ')}\`);
heapSort(data);
console.log(\`sorted: \${data.join(' ')}\`);

export {};
`,$e=`/**
 * Huffman coding.
 *
 * Builds an optimal prefix-free code: frequent symbols get short codes, rare
 * ones long codes. Start with one leaf per symbol in a min-priority queue
 * keyed by frequency, then repeatedly merge the two lightest trees until one
 * remains. Left edges are 0, right edges are 1.
 *
 * Ties are broken by creation order (leaves sorted by frequency, then
 * symbol), so the output is deterministic.
 *
 *   build O(n log n) for n distinct symbols
 *
 * Run: npx tsx huffman.ts
 */

interface HuffNode {
  weight: number;
  order: number; // tie-breaker: creation order
  symbol?: string;
  left?: HuffNode;
  right?: HuffNode;
}

/** Minimal binary min-heap ordered by (weight, order). */
class NodeQueue {
  private d: HuffNode[] = [];
  private less = (a: HuffNode, b: HuffNode): boolean =>
    a.weight !== b.weight ? a.weight < b.weight : a.order < b.order;
  get size(): number {
    return this.d.length;
  }
  push(x: HuffNode): void {
    const d = this.d;
    d.push(x);
    let i = d.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(d[i], d[p])) break;
      [d[i], d[p]] = [d[p], d[i]];
      i = p;
    }
  }
  pop(): HuffNode {
    const d = this.d;
    const top = d[0];
    const last = d.pop() as HuffNode;
    if (d.length > 0) {
      d[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < d.length && this.less(d[l], d[m])) m = l;
        if (r < d.length && this.less(d[r], d[m])) m = r;
        if (m === i) break;
        [d[i], d[m]] = [d[m], d[i]];
        i = m;
      }
    }
    return top;
  }
}

function buildTree(text: string): HuffNode | null {
  const freq = new Map<string, number>();
  for (const ch of text) freq.set(ch, (freq.get(ch) || 0) + 1);
  const leaves = [...freq.entries()].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1));
  const pq = new NodeQueue();
  let order = 0;
  for (const [symbol, weight] of leaves) pq.push({ weight, order: order++, symbol });
  if (pq.size === 0) return null;
  while (pq.size > 1) {
    const a = pq.pop();
    const b = pq.pop();
    pq.push({ weight: a.weight + b.weight, order: order++, left: a, right: b });
  }
  return pq.pop();
}

function buildCodes(root: HuffNode | null): Map<string, string> {
  const codes = new Map<string, string>();
  if (!root) return codes;
  if (root.symbol !== undefined) {
    codes.set(root.symbol, '0'); // only one distinct symbol
    return codes;
  }
  const walk = (node: HuffNode, prefix: string): void => {
    if (node.symbol !== undefined) codes.set(node.symbol, prefix);
    else {
      walk(node.left!, prefix + '0');
      walk(node.right!, prefix + '1');
    }
  };
  walk(root, '');
  return codes;
}

function encode(text: string, codes: Map<string, string>): string {
  return [...text].map((ch) => codes.get(ch)).join('');
}

function decode(bits: string, root: HuffNode): string {
  if (root.symbol !== undefined) return root.symbol.repeat(bits.length);
  let out = '';
  let node = root;
  for (const bit of bits) {
    node = (bit === '0' ? node.left : node.right)!;
    if (node.symbol !== undefined) {
      out += node.symbol;
      node = root;
    }
  }
  return out;
}

const text = 'abracadabra';
const root = buildTree(text)!;
const codes = buildCodes(root);
for (const sym of [...codes.keys()].sort()) console.log(\`\${sym}: \${codes.get(sym)}\`);
const bits = encode(text, codes);
console.log(\`encoded: \${bits}\`);
console.log(\`bits: \${bits.length} (vs \${text.length * 8} as ASCII)\`);
console.log(\`decoded: \${decode(bits, root)}\`);

export {};
`,Pe=`/**
 * Insertion sort.
 *
 * Builds a sorted prefix one element at a time: take the next element and
 * shift larger elements right until it fits. Like sorting a hand of cards.
 *
 *   best O(n) (already sorted), average/worst O(n^2), space O(1), stable
 *
 * Run: npx tsx insertion_sort.ts
 */

function insertionSort(a: number[]): void {
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j]; // shift right
      j--;
    }
    a[j + 1] = key;
  }
}

const data = [38, 27, 43, 3, 9, 82, 10, 3];
console.log(\`input:  \${data.join(' ')}\`);
insertionSort(data);
console.log(\`sorted: \${data.join(' ')}\`);

export {};
`,Ge=`/**
 * Singly linked list with head and tail pointers.
 *
 * Each node stores a value and a pointer to the next node. No contiguous
 * memory or resizing, but reaching index i means walking i links.
 *
 *   pushFront / pushBack   O(1)
 *   insertAt / removeAt    O(n)
 *   indexOf                O(n)
 *   reverse                O(n) time, O(1) extra space
 *
 * Run: npx tsx linked_list.ts
 */

class ListNode<T> {
  constructor(public value: T, public next: ListNode<T> | null = null) {}
}

class LinkedList<T> {
  head: ListNode<T> | null = null;
  tail: ListNode<T> | null = null;
  size = 0;

  pushFront(value: T): void {
    this.head = new ListNode(value, this.head);
    if (!this.tail) this.tail = this.head;
    this.size++;
  }

  pushBack(value: T): void {
    const node = new ListNode(value);
    if (!this.tail) {
      this.head = this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }
    this.size++;
  }

  insertAt(index: number, value: T): void {
    if (index < 0 || index > this.size) throw new RangeError(\`index \${index} out of range\`);
    if (index === 0) return this.pushFront(value);
    if (index === this.size) return this.pushBack(value);
    let prev = this.head!;
    for (let i = 0; i < index - 1; i++) prev = prev.next!;
    prev.next = new ListNode(value, prev.next);
    this.size++;
  }

  removeAt(index: number): T {
    if (index < 0 || index >= this.size) throw new RangeError(\`index \${index} out of range\`);
    let node: ListNode<T>;
    if (index === 0) {
      node = this.head!;
      this.head = node.next;
      if (!this.head) this.tail = null;
    } else {
      let prev = this.head!;
      for (let i = 0; i < index - 1; i++) prev = prev.next!;
      node = prev.next!;
      prev.next = node.next;
      if (node === this.tail) this.tail = prev;
    }
    this.size--;
    return node.value;
  }

  /** Remove the first node holding \`value\`. */
  remove(value: T): boolean {
    const i = this.indexOf(value);
    if (i === -1) return false;
    this.removeAt(i);
    return true;
  }

  indexOf(value: T): number {
    let node = this.head;
    for (let i = 0; node; i++, node = node.next) {
      if (node.value === value) return i;
    }
    return -1;
  }

  reverse(): void {
    let prev: ListNode<T> | null = null;
    let curr = this.head;
    this.tail = this.head;
    while (curr) {
      const next: ListNode<T> | null = curr.next;
      curr.next = prev; // flip the pointer
      prev = curr;
      curr = next;
    }
    this.head = prev;
  }

  *[Symbol.iterator](): IterableIterator<T> {
    for (let node = this.head; node; node = node.next) yield node.value;
  }
}

const list = new LinkedList<number>();
for (const v of [1, 2, 3]) list.pushBack(v);
list.pushFront(0);
list.insertAt(2, 9);
console.log(\`list: \${[...list].join(' ')}\`);
console.log(\`removeAt(0): \${list.removeAt(0)}\`);
console.log(\`remove(2): \${list.remove(2)}\`);
console.log(\`indexOf(9): \${list.indexOf(9)}\`);
list.reverse();
console.log(\`reversed: \${[...list].join(' ')}\`);

export {};
`,Me=`/**
 * Merge sort (top-down).
 *
 * Divide and conquer: split in half, sort each half recursively, then merge
 * the two sorted halves by repeatedly taking the smaller front element.
 *
 *   O(n log n) in every case, space O(n), stable
 *
 * Run: npx tsx merge_sort.ts
 */

function mergeSort(a: number[]): void {
  const aux = a.slice(); // one scratch buffer, reused by every merge

  const sort = (lo: number, hi: number): void => {
    if (hi <= lo) return;
    const mid = (lo + hi) >> 1;
    sort(lo, mid);
    sort(mid + 1, hi);
    for (let k = lo; k <= hi; k++) aux[k] = a[k];
    let i = lo;
    let j = mid + 1;
    for (let k = lo; k <= hi; k++) {
      if (i > mid) a[k] = aux[j++];
      else if (j > hi) a[k] = aux[i++];
      else if (aux[j] < aux[i]) a[k] = aux[j++];
      else a[k] = aux[i++]; // <= keeps equal elements in order (stable)
    }
  };

  sort(0, a.length - 1);
}

const data = [38, 27, 43, 3, 9, 82, 10, 3];
console.log(\`input:  \${data.join(' ')}\`);
mergeSort(data);
console.log(\`sorted: \${data.join(' ')}\`);

export {};
`,He=`/**
 * Queue: first in, first out (FIFO), backed by a circular buffer.
 *
 * Items join at the rear and leave from the front. Front and rear indices wrap
 * around instead of shifting elements, so both ends are O(1).
 *
 *   enqueue / dequeue / peek   O(1) amortized
 *
 * Run: npx tsx queue.ts
 */

class Queue<T> {
  private data: (T | undefined)[];
  private front = 0;
  private count = 0;

  constructor(capacity = 4) {
    this.data = new Array<T | undefined>(capacity);
  }

  get size(): number {
    return this.count;
  }

  isEmpty(): boolean {
    return this.count === 0;
  }

  enqueue(value: T): void {
    if (this.count === this.data.length) this.grow();
    this.data[(this.front + this.count) % this.data.length] = value;
    this.count++;
  }

  dequeue(): T {
    if (this.count === 0) throw new RangeError('dequeue from empty queue');
    const value = this.data[this.front] as T;
    this.data[this.front] = undefined;
    this.front = (this.front + 1) % this.data.length;
    this.count--;
    return value;
  }

  peek(): T {
    if (this.count === 0) throw new RangeError('peek at empty queue');
    return this.data[this.front] as T;
  }

  private grow(): void {
    const old = this.data;
    const n = old.length;
    this.data = new Array<T | undefined>(n * 2);
    for (let i = 0; i < this.count; i++) this.data[i] = old[(this.front + i) % n];
    this.front = 0;
  }
}

const q = new Queue<number>();
for (let v = 1; v <= 5; v++) q.enqueue(v);
console.log(\`peek: \${q.peek()}\`);
console.log(\`dequeue: \${q.dequeue()}\`);
console.log(\`dequeue: \${q.dequeue()}\`);
q.enqueue(6);
q.enqueue(7);
console.log(\`size: \${q.size}\`);
const drained: number[] = [];
while (!q.isEmpty()) drained.push(q.dequeue());
console.log(\`drain: \${drained.join(' ')}\`);

export {};
`,Ke=`/**
 * Quick sort (Lomuto partition, median-of-three pivot).
 *
 * Pick a pivot, partition so smaller values go left and larger go right, then
 * recurse on each side. The pivot lands in its final position after each
 * pass. Median-of-three avoids the O(n^2) worst case on already-sorted input.
 *
 *   average O(n log n), worst O(n^2), space O(log n), not stable
 *
 * Run: npx tsx quick_sort.ts
 */

function quickSort(a: number[]): void {
  const swap = (i: number, j: number): void => {
    [a[i], a[j]] = [a[j], a[i]];
  };

  const partition = (lo: number, hi: number): number => {
    const mid = (lo + hi) >> 1;
    // order a[lo], a[mid], a[hi]; then use the median as the pivot
    if (a[mid] < a[lo]) swap(mid, lo);
    if (a[hi] < a[lo]) swap(hi, lo);
    if (a[mid] < a[hi]) swap(mid, hi);
    const pivot = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      if (a[j] < pivot) swap(i++, j);
    }
    swap(i, hi);
    return i;
  };

  const sort = (lo: number, hi: number): void => {
    while (lo < hi) {
      const p = partition(lo, hi);
      // recurse into the smaller side to keep stack depth O(log n)
      if (p - lo < hi - p) {
        sort(lo, p - 1);
        lo = p + 1;
      } else {
        sort(p + 1, hi);
        hi = p - 1;
      }
    }
  };

  sort(0, a.length - 1);
}

const data = [38, 27, 43, 3, 9, 82, 10, 3];
console.log(\`input:  \${data.join(' ')}\`);
quickSort(data);
console.log(\`sorted: \${data.join(' ')}\`);

export {};
`,We=`/**
 * Red-black tree (CLRS algorithm, with a shared NIL sentinel).
 *
 * A self-balancing binary search tree. Rules:
 *   1. Every node is red or black.     2. The root is black.
 *   3. A red node has no red children. 4. Every root-to-leaf path has the same
 *                                         number of black nodes (black-height).
 * Recoloring and rotations after insert/delete keep height <= 2 log2(n + 1).
 *
 *   search / insert / delete   O(log n)
 *
 * Run: npx tsx red_black_tree.ts
 */

type Color = 'R' | 'B';

interface RBNode {
  key: number;
  color: Color;
  left: RBNode;
  right: RBNode;
  parent: RBNode;
}

class RedBlackTree {
  readonly NIL: RBNode;
  root: RBNode;

  constructor() {
    this.NIL = { key: NaN, color: 'B' } as RBNode;
    this.NIL.left = this.NIL.right = this.NIL.parent = this.NIL;
    this.root = this.NIL;
  }

  // ---------- search ----------
  contains(key: number): boolean {
    let node = this.root;
    while (node !== this.NIL) {
      if (key === node.key) return true;
      node = key < node.key ? node.left : node.right;
    }
    return false;
  }

  // ---------- rotations ----------
  private leftRotate(x: RBNode): void {
    const y = x.right;
    x.right = y.left;
    if (y.left !== this.NIL) y.left.parent = x;
    y.parent = x.parent;
    if (x.parent === this.NIL) this.root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    y.left = x;
    x.parent = y;
  }

  private rightRotate(x: RBNode): void {
    const y = x.left;
    x.left = y.right;
    if (y.right !== this.NIL) y.right.parent = x;
    y.parent = x.parent;
    if (x.parent === this.NIL) this.root = y;
    else if (x === x.parent.right) x.parent.right = y;
    else x.parent.left = y;
    y.right = x;
    x.parent = y;
  }

  // ---------- insert ----------
  insert(key: number): void {
    let parent = this.NIL;
    let node = this.root;
    while (node !== this.NIL) {
      parent = node;
      if (key === node.key) return; // no duplicates
      node = key < node.key ? node.left : node.right;
    }
    const z: RBNode = { key, color: 'R', left: this.NIL, right: this.NIL, parent };
    if (parent === this.NIL) this.root = z;
    else if (key < parent.key) parent.left = z;
    else parent.right = z;
    this.insertFixup(z);
  }

  private insertFixup(z: RBNode): void {
    while (z.parent.color === 'R') {
      const g = z.parent.parent;
      if (z.parent === g.left) {
        const uncle = g.right;
        if (uncle.color === 'R') { // case 1: recolor
          z.parent.color = uncle.color = 'B';
          g.color = 'R';
          z = g;
        } else {
          if (z === z.parent.right) { // case 2: inner child
            z = z.parent;
            this.leftRotate(z);
          }
          z.parent.color = 'B'; // case 3: outer child
          g.color = 'R';
          this.rightRotate(g);
        }
      } else { // mirror image
        const uncle = g.left;
        if (uncle.color === 'R') {
          z.parent.color = uncle.color = 'B';
          g.color = 'R';
          z = g;
        } else {
          if (z === z.parent.left) {
            z = z.parent;
            this.rightRotate(z);
          }
          z.parent.color = 'B';
          g.color = 'R';
          this.leftRotate(g);
        }
      }
    }
    this.root.color = 'B';
  }

  // ---------- delete ----------
  private transplant(u: RBNode, v: RBNode): void {
    if (u.parent === this.NIL) this.root = v;
    else if (u === u.parent.left) u.parent.left = v;
    else u.parent.right = v;
    v.parent = u.parent;
  }

  private minimum(node: RBNode): RBNode {
    while (node.left !== this.NIL) node = node.left;
    return node;
  }

  delete(key: number): boolean {
    let z = this.root;
    while (z !== this.NIL && z.key !== key) z = key < z.key ? z.left : z.right;
    if (z === this.NIL) return false;
    let y = z;
    let yColor = y.color;
    let x: RBNode;
    if (z.left === this.NIL) {
      x = z.right;
      this.transplant(z, z.right);
    } else if (z.right === this.NIL) {
      x = z.left;
      this.transplant(z, z.left);
    } else {
      y = this.minimum(z.right); // in-order successor
      yColor = y.color;
      x = y.right;
      if (y.parent === z) {
        x.parent = y;
      } else {
        this.transplant(y, y.right);
        y.right = z.right;
        y.right.parent = y;
      }
      this.transplant(z, y);
      y.left = z.left;
      y.left.parent = y;
      y.color = z.color;
    }
    if (yColor === 'B') this.deleteFixup(x);
    return true;
  }

  private deleteFixup(x: RBNode): void {
    while (x !== this.root && x.color === 'B') {
      if (x === x.parent.left) {
        let w = x.parent.right;
        if (w.color === 'R') { // case 1
          w.color = 'B';
          x.parent.color = 'R';
          this.leftRotate(x.parent);
          w = x.parent.right;
        }
        if (w.left.color === 'B' && w.right.color === 'B') { // case 2
          w.color = 'R';
          x = x.parent;
        } else {
          if (w.right.color === 'B') { // case 3
            w.left.color = 'B';
            w.color = 'R';
            this.rightRotate(w);
            w = x.parent.right;
          }
          w.color = x.parent.color; // case 4
          x.parent.color = 'B';
          w.right.color = 'B';
          this.leftRotate(x.parent);
          x = this.root;
        }
      } else { // mirror image
        let w = x.parent.left;
        if (w.color === 'R') {
          w.color = 'B';
          x.parent.color = 'R';
          this.rightRotate(x.parent);
          w = x.parent.left;
        }
        if (w.right.color === 'B' && w.left.color === 'B') {
          w.color = 'R';
          x = x.parent;
        } else {
          if (w.left.color === 'B') {
            w.right.color = 'B';
            w.color = 'R';
            this.leftRotate(w);
            w = x.parent.left;
          }
          w.color = x.parent.color;
          x.parent.color = 'B';
          w.left.color = 'B';
          this.rightRotate(x.parent);
          x = this.root;
        }
      }
    }
    x.color = 'B';
  }

  // ---------- helpers ----------
  inOrder(): number[] {
    const out: number[] = [];
    const walk = (n: RBNode): void => {
      if (n === this.NIL) return;
      walk(n.left);
      out.push(n.key);
      walk(n.right);
    };
    walk(this.root);
    return out;
  }

  /** Black-height, or -1 if any red-black rule is broken. */
  blackHeight(): number {
    const check = (n: RBNode): number => {
      if (n === this.NIL) return 0;
      if (n.color === 'R' && (n.left.color === 'R' || n.right.color === 'R')) return -1;
      const lh = check(n.left);
      const rh = check(n.right);
      if (lh === -1 || rh === -1 || lh !== rh) return -1;
      return lh + (n.color === 'B' ? 1 : 0);
    };
    return this.root.color === 'B' ? check(this.root) : -1;
  }
}

const t = new RedBlackTree();
for (let k = 1; k <= 10; k++) t.insert(k);
console.log(\`in-order: \${t.inOrder().join(' ')}\`);
console.log(\`root: \${t.root.key} black-height: \${t.blackHeight()}\`);
for (const k of [4, 1, 7]) t.delete(k);
console.log(\`after deleting 4 1 7: \${t.inOrder().join(' ')}\`);
console.log(\`root: \${t.root.key} black-height: \${t.blackHeight()}\`);
console.log(\`contains(5): \${t.contains(5)} contains(7): \${t.contains(7)}\`);

export {};
`,Ve=`/**
 * Stack: last in, first out (LIFO), backed by a growable array.
 *
 *   push / pop / peek   O(1) amortized
 *
 * Run: npx tsx stack.ts
 */

class Stack<T> {
  private items: T[] = [];

  push(value: T): void {
    this.items.push(value);
  }

  pop(): T {
    if (this.items.length === 0) throw new RangeError('pop from empty stack (underflow)');
    return this.items.pop() as T;
  }

  peek(): T {
    if (this.items.length === 0) throw new RangeError('peek at empty stack');
    return this.items[this.items.length - 1];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  get size(): number {
    return this.items.length;
  }
}

const s = new Stack<number>();
for (const v of [10, 20, 30]) s.push(v);
console.log(\`peek: \${s.peek()}\`);
console.log(\`pop: \${s.pop()}\`);
console.log(\`pop: \${s.pop()}\`);
console.log(\`size: \${s.size}\`);
console.log(\`pop: \${s.pop()}\`);
console.log(\`isEmpty: \${s.isEmpty()}\`);

export {};
`;var fn={exports:{}},Sn;function Qe(){return Sn||(Sn=1,(function(n){var e=typeof window<"u"?window:typeof WorkerGlobalScope<"u"&&self instanceof WorkerGlobalScope?self:{};/**
 * Prism: Lightweight, robust, elegant syntax highlighting
 *
 * @license MIT <https://opensource.org/licenses/MIT>
 * @author Lea Verou <https://lea.verou.me>
 * @namespace
 * @public
 */var t=(function(r){var o=/(?:^|\s)lang(?:uage)?-([\w-]+)(?=\s|$)/i,s=0,p={},c={manual:r.Prism&&r.Prism.manual,disableWorkerMessageHandler:r.Prism&&r.Prism.disableWorkerMessageHandler,util:{encode:function i(a){return a instanceof _?new _(a.type,i(a.content),a.alias):Array.isArray(a)?a.map(i):a.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/\u00a0/g," ")},type:function(i){return Object.prototype.toString.call(i).slice(8,-1)},objId:function(i){return i.__id||Object.defineProperty(i,"__id",{value:++s}),i.__id},clone:function i(a,d){d=d||{};var l,u;switch(c.util.type(a)){case"Object":if(u=c.util.objId(a),d[u])return d[u];l={},d[u]=l;for(var h in a)a.hasOwnProperty(h)&&(l[h]=i(a[h],d));return l;case"Array":return u=c.util.objId(a),d[u]?d[u]:(l=[],d[u]=l,a.forEach(function(f,v){l[v]=i(f,d)}),l);default:return a}},getLanguage:function(i){for(;i;){var a=o.exec(i.className);if(a)return a[1].toLowerCase();i=i.parentElement}return"none"},setLanguage:function(i,a){i.className=i.className.replace(RegExp(o,"gi"),""),i.classList.add("language-"+a)},currentScript:function(){if(typeof document>"u")return null;if(document.currentScript&&document.currentScript.tagName==="SCRIPT")return document.currentScript;try{throw new Error}catch(l){var i=(/at [^(\r\n]*\((.*):[^:]+:[^:]+\)$/i.exec(l.stack)||[])[1];if(i){var a=document.getElementsByTagName("script");for(var d in a)if(a[d].src==i)return a[d]}return null}},isActive:function(i,a,d){for(var l="no-"+a;i;){var u=i.classList;if(u.contains(a))return!0;if(u.contains(l))return!1;i=i.parentElement}return!!d}},languages:{plain:p,plaintext:p,text:p,txt:p,extend:function(i,a){var d=c.util.clone(c.languages[i]);for(var l in a)d[l]=a[l];return d},insertBefore:function(i,a,d,l){l=l||c.languages;var u=l[i],h={};for(var f in u)if(u.hasOwnProperty(f)){if(f==a)for(var v in d)d.hasOwnProperty(v)&&(h[v]=d[v]);d.hasOwnProperty(f)||(h[f]=u[f])}var m=l[i];return l[i]=h,c.languages.DFS(c.languages,function(O,N){N===m&&O!=i&&(this[O]=h)}),h},DFS:function i(a,d,l,u){u=u||{};var h=c.util.objId;for(var f in a)if(a.hasOwnProperty(f)){d.call(a,f,a[f],l||f);var v=a[f],m=c.util.type(v);m==="Object"&&!u[h(v)]?(u[h(v)]=!0,i(v,d,null,u)):m==="Array"&&!u[h(v)]&&(u[h(v)]=!0,i(v,d,f,u))}}},plugins:{},highlightAll:function(i,a){c.highlightAllUnder(document,i,a)},highlightAllUnder:function(i,a,d){var l={callback:d,container:i,selector:'code[class*="language-"], [class*="language-"] code, code[class*="lang-"], [class*="lang-"] code'};c.hooks.run("before-highlightall",l),l.elements=Array.prototype.slice.apply(l.container.querySelectorAll(l.selector)),c.hooks.run("before-all-elements-highlight",l);for(var u=0,h;h=l.elements[u++];)c.highlightElement(h,a===!0,l.callback)},highlightElement:function(i,a,d){var l=c.util.getLanguage(i),u=c.languages[l];c.util.setLanguage(i,l);var h=i.parentElement;h&&h.nodeName.toLowerCase()==="pre"&&c.util.setLanguage(h,l);var f=i.textContent,v={element:i,language:l,grammar:u,code:f};function m(N){v.highlightedCode=N,c.hooks.run("before-insert",v),v.element.innerHTML=v.highlightedCode,c.hooks.run("after-highlight",v),c.hooks.run("complete",v),d&&d.call(v.element)}if(c.hooks.run("before-sanity-check",v),h=v.element.parentElement,h&&h.nodeName.toLowerCase()==="pre"&&!h.hasAttribute("tabindex")&&h.setAttribute("tabindex","0"),!v.code){c.hooks.run("complete",v),d&&d.call(v.element);return}if(c.hooks.run("before-highlight",v),!v.grammar){m(c.util.encode(v.code));return}if(a&&r.Worker){var O=new Worker(c.filename);O.onmessage=function(N){m(N.data)},O.postMessage(JSON.stringify({language:v.language,code:v.code,immediateClose:!0}))}else m(c.highlight(v.code,v.grammar,v.language))},highlight:function(i,a,d){var l={code:i,grammar:a,language:d};if(c.hooks.run("before-tokenize",l),!l.grammar)throw new Error('The language "'+l.language+'" has no grammar.');return l.tokens=c.tokenize(l.code,l.grammar),c.hooks.run("after-tokenize",l),_.stringify(c.util.encode(l.tokens),l.language)},tokenize:function(i,a){var d=a.rest;if(d){for(var l in d)a[l]=d[l];delete a.rest}var u=new y;return z(u,u.head,i),g(i,u,a,u.head,0),R(u)},hooks:{all:{},add:function(i,a){var d=c.hooks.all;d[i]=d[i]||[],d[i].push(a)},run:function(i,a){var d=c.hooks.all[i];if(!(!d||!d.length))for(var l=0,u;u=d[l++];)u(a)}},Token:_};r.Prism=c;function _(i,a,d,l){this.type=i,this.content=a,this.alias=d,this.length=(l||"").length|0}_.stringify=function i(a,d){if(typeof a=="string")return a;if(Array.isArray(a)){var l="";return a.forEach(function(m){l+=i(m,d)}),l}var u={type:a.type,content:i(a.content,d),tag:"span",classes:["token",a.type],attributes:{},language:d},h=a.alias;h&&(Array.isArray(h)?Array.prototype.push.apply(u.classes,h):u.classes.push(h)),c.hooks.run("wrap",u);var f="";for(var v in u.attributes)f+=" "+v+'="'+(u.attributes[v]||"").replace(/"/g,"&quot;")+'"';return"<"+u.tag+' class="'+u.classes.join(" ")+'"'+f+">"+u.content+"</"+u.tag+">"};function w(i,a,d,l){i.lastIndex=a;var u=i.exec(d);if(u&&l&&u[1]){var h=u[1].length;u.index+=h,u[0]=u[0].slice(h)}return u}function g(i,a,d,l,u,h){for(var f in d)if(!(!d.hasOwnProperty(f)||!d[f])){var v=d[f];v=Array.isArray(v)?v:[v];for(var m=0;m<v.length;++m){if(h&&h.cause==f+","+m)return;var O=v[m],N=O.inside,K=!!O.lookbehind,D=!!O.greedy,$=O.alias;if(D&&!O.pattern.global){var G=O.pattern.toString().match(/[imsuy]*$/)[0];O.pattern=RegExp(O.pattern.source,G+"g")}for(var C=O.pattern||O,S=l.next,j=u;S!==a.tail&&!(h&&j>=h.reach);j+=S.value.length,S=S.next){var H=S.value;if(a.length>i.length)return;if(!(H instanceof _)){var I=1,E;if(D){if(E=w(C,j,i,K),!E||E.index>=i.length)break;var M=E.index,V=E.index+E[0].length,A=j;for(A+=S.value.length;M>=A;)S=S.next,A+=S.value.length;if(A-=S.value.length,j=A,S.value instanceof _)continue;for(var q=S;q!==a.tail&&(A<V||typeof q.value=="string");q=q.next)I++,A+=q.value.length;I--,H=i.slice(j,A),E.index-=j}else if(E=w(C,0,H,K),!E)continue;var M=E.index,J=E[0],Z=H.slice(0,M),sn=H.slice(M+J.length),nn=j+H.length;h&&nn>h.reach&&(h.reach=nn);var Y=S.prev;Z&&(Y=z(a,Y,Z),j+=Z.length),T(a,Y,I);var ln=new _(f,N?c.tokenize(J,N):J,$,J);if(S=z(a,Y,ln),sn&&z(a,S,sn),I>1){var en={cause:f+","+m,reach:nn};g(i,a,d,S.prev,j,en),h&&en.reach>h.reach&&(h.reach=en.reach)}}}}}}function y(){var i={value:null,prev:null,next:null},a={value:null,prev:i,next:null};i.next=a,this.head=i,this.tail=a,this.length=0}function z(i,a,d){var l=a.next,u={value:d,prev:a,next:l};return a.next=u,l.prev=u,i.length++,u}function T(i,a,d){for(var l=a.next,u=0;u<d&&l!==i.tail;u++)l=l.next;a.next=l,l.prev=a,i.length-=u}function R(i){for(var a=[],d=i.head.next;d!==i.tail;)a.push(d.value),d=d.next;return a}if(!r.document)return r.addEventListener&&(c.disableWorkerMessageHandler||r.addEventListener("message",function(i){var a=JSON.parse(i.data),d=a.language,l=a.code,u=a.immediateClose;r.postMessage(c.highlight(l,c.languages[d],d)),u&&r.close()},!1)),c;var k=c.util.currentScript();k&&(c.filename=k.src,k.hasAttribute("data-manual")&&(c.manual=!0));function b(){c.manual||c.highlightAll()}if(!c.manual){var x=document.readyState;x==="loading"||x==="interactive"&&k&&k.defer?document.addEventListener("DOMContentLoaded",b):window.requestAnimationFrame?window.requestAnimationFrame(b):window.setTimeout(b,16)}return c})(e);n.exports&&(n.exports=t),typeof Rn<"u"&&(Rn.Prism=t),t.languages.markup={comment:{pattern:/<!--(?:(?!<!--)[\s\S])*?-->/,greedy:!0},prolog:{pattern:/<\?[\s\S]+?\?>/,greedy:!0},doctype:{pattern:/<!DOCTYPE(?:[^>"'[\]]|"[^"]*"|'[^']*')+(?:\[(?:[^<"'\]]|"[^"]*"|'[^']*'|<(?!!--)|<!--(?:[^-]|-(?!->))*-->)*\]\s*)?>/i,greedy:!0,inside:{"internal-subset":{pattern:/(^[^\[]*\[)[\s\S]+(?=\]>$)/,lookbehind:!0,greedy:!0,inside:null},string:{pattern:/"[^"]*"|'[^']*'/,greedy:!0},punctuation:/^<!|>$|[[\]]/,"doctype-tag":/^DOCTYPE/i,name:/[^\s<>'"]+/}},cdata:{pattern:/<!\[CDATA\[[\s\S]*?\]\]>/i,greedy:!0},tag:{pattern:/<\/?(?!\d)[^\s>\/=$<%]+(?:\s(?:\s*[^\s>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s'">=]+(?=[\s>]))|(?=[\s/>])))+)?\s*\/?>/,greedy:!0,inside:{tag:{pattern:/^<\/?[^\s>\/]+/,inside:{punctuation:/^<\/?/,namespace:/^[^\s>\/:]+:/}},"special-attr":[],"attr-value":{pattern:/=\s*(?:"[^"]*"|'[^']*'|[^\s'">=]+)/,inside:{punctuation:[{pattern:/^=/,alias:"attr-equals"},{pattern:/^(\s*)["']|["']$/,lookbehind:!0}]}},punctuation:/\/?>/,"attr-name":{pattern:/[^\s>\/]+/,inside:{namespace:/^[^\s>\/:]+:/}}}},entity:[{pattern:/&[\da-z]{1,8};/i,alias:"named-entity"},/&#x?[\da-f]{1,8};/i]},t.languages.markup.tag.inside["attr-value"].inside.entity=t.languages.markup.entity,t.languages.markup.doctype.inside["internal-subset"].inside=t.languages.markup,t.hooks.add("wrap",function(r){r.type==="entity"&&(r.attributes.title=r.content.replace(/&amp;/,"&"))}),Object.defineProperty(t.languages.markup.tag,"addInlined",{value:function(o,s){var p={};p["language-"+s]={pattern:/(^<!\[CDATA\[)[\s\S]+?(?=\]\]>$)/i,lookbehind:!0,inside:t.languages[s]},p.cdata=/^<!\[CDATA\[|\]\]>$/i;var c={"included-cdata":{pattern:/<!\[CDATA\[[\s\S]*?\]\]>/i,inside:p}};c["language-"+s]={pattern:/[\s\S]+/,inside:t.languages[s]};var _={};_[o]={pattern:RegExp(/(<__[^>]*>)(?:<!\[CDATA\[(?:[^\]]|\](?!\]>))*\]\]>|(?!<!\[CDATA\[)[\s\S])*?(?=<\/__>)/.source.replace(/__/g,function(){return o}),"i"),lookbehind:!0,greedy:!0,inside:c},t.languages.insertBefore("markup","cdata",_)}}),Object.defineProperty(t.languages.markup.tag,"addAttribute",{value:function(r,o){t.languages.markup.tag.inside["special-attr"].push({pattern:RegExp(/(^|["'\s])/.source+"(?:"+r+")"+/\s*=\s*(?:"[^"]*"|'[^']*'|[^\s'">=]+(?=[\s>]))/.source,"i"),lookbehind:!0,inside:{"attr-name":/^[^\s=]+/,"attr-value":{pattern:/=[\s\S]+/,inside:{value:{pattern:/(^=\s*(["']|(?!["'])))\S[\s\S]*(?=\2$)/,lookbehind:!0,alias:[o,"language-"+o],inside:t.languages[o]},punctuation:[{pattern:/^=/,alias:"attr-equals"},/"|'/]}}}})}}),t.languages.html=t.languages.markup,t.languages.mathml=t.languages.markup,t.languages.svg=t.languages.markup,t.languages.xml=t.languages.extend("markup",{}),t.languages.ssml=t.languages.xml,t.languages.atom=t.languages.xml,t.languages.rss=t.languages.xml,(function(r){var o=/(?:"(?:\\(?:\r\n|[\s\S])|[^"\\\r\n])*"|'(?:\\(?:\r\n|[\s\S])|[^'\\\r\n])*')/;r.languages.css={comment:/\/\*[\s\S]*?\*\//,atrule:{pattern:RegExp("@[\\w-](?:"+/[^;{\s"']|\s+(?!\s)/.source+"|"+o.source+")*?"+/(?:;|(?=\s*\{))/.source),inside:{rule:/^@[\w-]+/,"selector-function-argument":{pattern:/(\bselector\s*\(\s*(?![\s)]))(?:[^()\s]|\s+(?![\s)])|\((?:[^()]|\([^()]*\))*\))+(?=\s*\))/,lookbehind:!0,alias:"selector"},keyword:{pattern:/(^|[^\w-])(?:and|not|only|or)(?![\w-])/,lookbehind:!0}}},url:{pattern:RegExp("\\burl\\((?:"+o.source+"|"+/(?:[^\\\r\n()"']|\\[\s\S])*/.source+")\\)","i"),greedy:!0,inside:{function:/^url/i,punctuation:/^\(|\)$/,string:{pattern:RegExp("^"+o.source+"$"),alias:"url"}}},selector:{pattern:RegExp(`(^|[{}\\s])[^{}\\s](?:[^{};"'\\s]|\\s+(?![\\s{])|`+o.source+")*(?=\\s*\\{)"),lookbehind:!0},string:{pattern:o,greedy:!0},property:{pattern:/(^|[^-\w\xA0-\uFFFF])(?!\s)[-_a-z\xA0-\uFFFF](?:(?!\s)[-\w\xA0-\uFFFF])*(?=\s*:)/i,lookbehind:!0},important:/!important\b/i,function:{pattern:/(^|[^-a-z0-9])[-a-z0-9]+(?=\()/i,lookbehind:!0},punctuation:/[(){};:,]/},r.languages.css.atrule.inside.rest=r.languages.css;var s=r.languages.markup;s&&(s.tag.addInlined("style","css"),s.tag.addAttribute("style","css"))})(t),t.languages.clike={comment:[{pattern:/(^|[^\\])\/\*[\s\S]*?(?:\*\/|$)/,lookbehind:!0,greedy:!0},{pattern:/(^|[^\\:])\/\/.*/,lookbehind:!0,greedy:!0}],string:{pattern:/(["'])(?:\\(?:\r\n|[\s\S])|(?!\1)[^\\\r\n])*\1/,greedy:!0},"class-name":{pattern:/(\b(?:class|extends|implements|instanceof|interface|new|trait)\s+|\bcatch\s+\()[\w.\\]+/i,lookbehind:!0,inside:{punctuation:/[.\\]/}},keyword:/\b(?:break|catch|continue|do|else|finally|for|function|if|in|instanceof|new|null|return|throw|try|while)\b/,boolean:/\b(?:false|true)\b/,function:/\b\w+(?=\()/,number:/\b0x[\da-f]+\b|(?:\b\d+(?:\.\d*)?|\B\.\d+)(?:e[+-]?\d+)?/i,operator:/[<>]=?|[!=]=?=?|--?|\+\+?|&&?|\|\|?|[?*/~^%]/,punctuation:/[{}[\];(),.:]/},t.languages.javascript=t.languages.extend("clike",{"class-name":[t.languages.clike["class-name"],{pattern:/(^|[^$\w\xA0-\uFFFF])(?!\s)[_$A-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\.(?:constructor|prototype))/,lookbehind:!0}],keyword:[{pattern:/((?:^|\})\s*)catch\b/,lookbehind:!0},{pattern:/(^|[^.]|\.\.\.\s*)\b(?:as|assert(?=\s*\{)|async(?=\s*(?:function\b|\(|[$\w\xA0-\uFFFF]|$))|await|break|case|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally(?=\s*(?:\{|$))|for|from(?=\s*(?:['"]|$))|function|(?:get|set)(?=\s*(?:[#\[$\w\xA0-\uFFFF]|$))|if|implements|import|in|instanceof|interface|let|new|null|of|package|private|protected|public|return|static|super|switch|this|throw|try|typeof|undefined|var|void|while|with|yield)\b/,lookbehind:!0}],function:/#?(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*(?:\.\s*(?:apply|bind|call)\s*)?\()/,number:{pattern:RegExp(/(^|[^\w$])/.source+"(?:"+(/NaN|Infinity/.source+"|"+/0[bB][01]+(?:_[01]+)*n?/.source+"|"+/0[oO][0-7]+(?:_[0-7]+)*n?/.source+"|"+/0[xX][\dA-Fa-f]+(?:_[\dA-Fa-f]+)*n?/.source+"|"+/\d+(?:_\d+)*n/.source+"|"+/(?:\d+(?:_\d+)*(?:\.(?:\d+(?:_\d+)*)?)?|\.\d+(?:_\d+)*)(?:[Ee][+-]?\d+(?:_\d+)*)?/.source)+")"+/(?![\w$])/.source),lookbehind:!0},operator:/--|\+\+|\*\*=?|=>|&&=?|\|\|=?|[!=]==|<<=?|>>>?=?|[-+*/%&|^!=<>]=?|\.{3}|\?\?=?|\?\.?|[~:]/}),t.languages.javascript["class-name"][0].pattern=/(\b(?:class|extends|implements|instanceof|interface|new)\s+)[\w.\\]+/,t.languages.insertBefore("javascript","keyword",{regex:{pattern:RegExp(/((?:^|[^$\w\xA0-\uFFFF."'\])\s]|\b(?:return|yield))\s*)/.source+/\//.source+"(?:"+/(?:\[(?:[^\]\\\r\n]|\\.)*\]|\\.|[^/\\\[\r\n])+\/[dgimyus]{0,7}/.source+"|"+/(?:\[(?:[^[\]\\\r\n]|\\.|\[(?:[^[\]\\\r\n]|\\.|\[(?:[^[\]\\\r\n]|\\.)*\])*\])*\]|\\.|[^/\\\[\r\n])+\/[dgimyus]{0,7}v[dgimyus]{0,7}/.source+")"+/(?=(?:\s|\/\*(?:[^*]|\*(?!\/))*\*\/)*(?:$|[\r\n,.;:})\]]|\/\/))/.source),lookbehind:!0,greedy:!0,inside:{"regex-source":{pattern:/^(\/)[\s\S]+(?=\/[a-z]*$)/,lookbehind:!0,alias:"language-regex",inside:t.languages.regex},"regex-delimiter":/^\/|\/$/,"regex-flags":/^[a-z]+$/}},"function-variable":{pattern:/#?(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*[=:]\s*(?:async\s*)?(?:\bfunction\b|(?:\((?:[^()]|\([^()]*\))*\)|(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*)\s*=>))/,alias:"function"},parameter:[{pattern:/(function(?:\s+(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*)?\s*\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\))/,lookbehind:!0,inside:t.languages.javascript},{pattern:/(^|[^$\w\xA0-\uFFFF])(?!\s)[_$a-z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*=>)/i,lookbehind:!0,inside:t.languages.javascript},{pattern:/(\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\)\s*=>)/,lookbehind:!0,inside:t.languages.javascript},{pattern:/((?:\b|\s|^)(?!(?:as|async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|null|of|package|private|protected|public|return|set|static|super|switch|this|throw|try|typeof|undefined|var|void|while|with|yield)(?![$\w\xA0-\uFFFF]))(?:(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*\s*)\(\s*|\]\s*\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\)\s*\{)/,lookbehind:!0,inside:t.languages.javascript}],constant:/\b[A-Z](?:[A-Z_]|\dx?)*\b/}),t.languages.insertBefore("javascript","string",{hashbang:{pattern:/^#!.*/,greedy:!0,alias:"comment"},"template-string":{pattern:/`(?:\\[\s\S]|\$\{(?:[^{}]|\{(?:[^{}]|\{[^}]*\})*\})+\}|(?!\$\{)[^\\`])*`/,greedy:!0,inside:{"template-punctuation":{pattern:/^`|`$/,alias:"string"},interpolation:{pattern:/((?:^|[^\\])(?:\\{2})*)\$\{(?:[^{}]|\{(?:[^{}]|\{[^}]*\})*\})+\}/,lookbehind:!0,inside:{"interpolation-punctuation":{pattern:/^\$\{|\}$/,alias:"punctuation"},rest:t.languages.javascript}},string:/[\s\S]+/}},"string-property":{pattern:/((?:^|[,{])[ \t]*)(["'])(?:\\(?:\r\n|[\s\S])|(?!\2)[^\\\r\n])*\2(?=\s*:)/m,lookbehind:!0,greedy:!0,alias:"property"}}),t.languages.insertBefore("javascript","operator",{"literal-property":{pattern:/((?:^|[,{])[ \t]*)(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*:)/m,lookbehind:!0,alias:"property"}}),t.languages.markup&&(t.languages.markup.tag.addInlined("script","javascript"),t.languages.markup.tag.addAttribute(/on(?:abort|blur|change|click|composition(?:end|start|update)|dblclick|error|focus(?:in|out)?|key(?:down|up)|load|mouse(?:down|enter|leave|move|out|over|up)|reset|resize|scroll|select|slotchange|submit|unload|wheel)/.source,"javascript")),t.languages.js=t.languages.javascript,(function(){if(typeof t>"u"||typeof document>"u")return;Element.prototype.matches||(Element.prototype.matches=Element.prototype.msMatchesSelector||Element.prototype.webkitMatchesSelector);var r="Loading…",o=function(k,b){return"✖ Error "+k+" while fetching file: "+b},s="✖ Error: File does not exist or is empty",p={js:"javascript",py:"python",rb:"ruby",ps1:"powershell",psm1:"powershell",sh:"bash",bat:"batch",h:"c",tex:"latex"},c="data-src-status",_="loading",w="loaded",g="failed",y="pre[data-src]:not(["+c+'="'+w+'"]):not(['+c+'="'+_+'"])';function z(k,b,x){var i=new XMLHttpRequest;i.open("GET",k,!0),i.onreadystatechange=function(){i.readyState==4&&(i.status<400&&i.responseText?b(i.responseText):i.status>=400?x(o(i.status,i.statusText)):x(s))},i.send(null)}function T(k){var b=/^\s*(\d+)\s*(?:(,)\s*(?:(\d+)\s*)?)?$/.exec(k||"");if(b){var x=Number(b[1]),i=b[2],a=b[3];return i?a?[x,Number(a)]:[x,void 0]:[x,x]}}t.hooks.add("before-highlightall",function(k){k.selector+=", "+y}),t.hooks.add("before-sanity-check",function(k){var b=k.element;if(b.matches(y)){k.code="",b.setAttribute(c,_);var x=b.appendChild(document.createElement("CODE"));x.textContent=r;var i=b.getAttribute("data-src"),a=k.language;if(a==="none"){var d=(/\.(\w+)$/.exec(i)||[,"none"])[1];a=p[d]||d}t.util.setLanguage(x,a),t.util.setLanguage(b,a);var l=t.plugins.autoloader;l&&l.loadLanguages(a),z(i,function(u){b.setAttribute(c,w);var h=T(b.getAttribute("data-range"));if(h){var f=u.split(/\r\n?|\n/g),v=h[0],m=h[1]==null?f.length:h[1];v<0&&(v+=f.length),v=Math.max(0,Math.min(v-1,f.length)),m<0&&(m+=f.length),m=Math.max(0,Math.min(m,f.length)),u=f.slice(v,m).join(`
`),b.hasAttribute("data-start")||b.setAttribute("data-start",String(v+1))}x.textContent=u,t.highlightElement(x)},function(u){b.setAttribute(c,g),x.textContent=u})}}),t.plugins.fileHighlight={highlight:function(b){for(var x=(b||document).querySelectorAll(y),i=0,a;a=x[i++];)t.highlightElement(a)}};var R=!1;t.fileHighlight=function(){R||(console.warn("Prism.fileHighlight is deprecated. Use `Prism.plugins.fileHighlight.highlight` instead."),R=!0),t.plugins.fileHighlight.highlight.apply(this,arguments)}})()})(fn)),fn.exports}var Ue=Qe();const On=Vn(Ue);Prism.languages.clike={comment:[{pattern:/(^|[^\\])\/\*[\s\S]*?(?:\*\/|$)/,lookbehind:!0,greedy:!0},{pattern:/(^|[^\\:])\/\/.*/,lookbehind:!0,greedy:!0}],string:{pattern:/(["'])(?:\\(?:\r\n|[\s\S])|(?!\1)[^\\\r\n])*\1/,greedy:!0},"class-name":{pattern:/(\b(?:class|extends|implements|instanceof|interface|new|trait)\s+|\bcatch\s+\()[\w.\\]+/i,lookbehind:!0,inside:{punctuation:/[.\\]/}},keyword:/\b(?:break|catch|continue|do|else|finally|for|function|if|in|instanceof|new|null|return|throw|try|while)\b/,boolean:/\b(?:false|true)\b/,function:/\b\w+(?=\()/,number:/\b0x[\da-f]+\b|(?:\b\d+(?:\.\d*)?|\B\.\d+)(?:e[+-]?\d+)?/i,operator:/[<>]=?|[!=]=?=?|--?|\+\+?|&&?|\|\|?|[?*/~^%]/,punctuation:/[{}[\];(),.:]/};Prism.languages.c=Prism.languages.extend("clike",{comment:{pattern:/\/\/(?:[^\r\n\\]|\\(?:\r\n?|\n|(?![\r\n])))*|\/\*[\s\S]*?(?:\*\/|$)/,greedy:!0},string:{pattern:/"(?:\\(?:\r\n|[\s\S])|[^"\\\r\n])*"/,greedy:!0},"class-name":{pattern:/(\b(?:enum|struct)\s+(?:__attribute__\s*\(\([\s\S]*?\)\)\s*)?)\w+|\b[a-z]\w*_t\b/,lookbehind:!0},keyword:/\b(?:_Alignas|_Alignof|_Atomic|_Bool|_Complex|_Generic|_Imaginary|_Noreturn|_Static_assert|_Thread_local|__attribute__|asm|auto|break|case|char|const|continue|default|do|double|else|enum|extern|float|for|goto|if|inline|int|long|register|return|short|signed|sizeof|static|struct|switch|typedef|typeof|union|unsigned|void|volatile|while)\b/,function:/\b[a-z_]\w*(?=\s*\()/i,number:/(?:\b0x(?:[\da-f]+(?:\.[\da-f]*)?|\.[\da-f]+)(?:p[+-]?\d+)?|(?:\b\d+(?:\.\d*)?|\B\.\d+)(?:e[+-]?\d+)?)[ful]{0,4}/i,operator:/>>=?|<<=?|->|([-+&|:])\1|[?:~]|[-+*/%&|^!=<>]=?/});Prism.languages.insertBefore("c","string",{char:{pattern:/'(?:\\(?:\r\n|[\s\S])|[^'\\\r\n]){0,32}'/,greedy:!0}});Prism.languages.insertBefore("c","string",{macro:{pattern:/(^[\t ]*)#\s*[a-z](?:[^\r\n\\/]|\/(?!\*)|\/\*(?:[^*]|\*(?!\/))*\*\/|\\(?:\r\n|[\s\S]))*/im,lookbehind:!0,greedy:!0,alias:"property",inside:{string:[{pattern:/^(#\s*include\s*)<[^>]+>/,lookbehind:!0},Prism.languages.c.string],char:Prism.languages.c.char,comment:Prism.languages.c.comment,"macro-name":[{pattern:/(^#\s*define\s+)\w+\b(?!\()/i,lookbehind:!0},{pattern:/(^#\s*define\s+)\w+\b(?=\()/i,lookbehind:!0,alias:"function"}],directive:{pattern:/^(#\s*)[a-z]+/,lookbehind:!0,alias:"keyword"},"directive-hash":/^#/,punctuation:/##|\\(?=[\r\n])/,expression:{pattern:/\S[\s\S]*/,inside:Prism.languages.c}}}});Prism.languages.insertBefore("c","function",{constant:/\b(?:EOF|NULL|SEEK_CUR|SEEK_END|SEEK_SET|__DATE__|__FILE__|__LINE__|__TIMESTAMP__|__TIME__|__func__|stderr|stdin|stdout)\b/});delete Prism.languages.c.boolean;var Ln={},Nn;function Je(){return Nn||(Nn=1,(function(n){var e=/\b(?:alignas|alignof|asm|auto|bool|break|case|catch|char|char16_t|char32_t|char8_t|class|co_await|co_return|co_yield|compl|concept|const|const_cast|consteval|constexpr|constinit|continue|decltype|default|delete|do|double|dynamic_cast|else|enum|explicit|export|extern|final|float|for|friend|goto|if|import|inline|int|int16_t|int32_t|int64_t|int8_t|long|module|mutable|namespace|new|noexcept|nullptr|operator|override|private|protected|public|register|reinterpret_cast|requires|return|short|signed|sizeof|static|static_assert|static_cast|struct|switch|template|this|thread_local|throw|try|typedef|typeid|typename|uint16_t|uint32_t|uint64_t|uint8_t|union|unsigned|using|virtual|void|volatile|wchar_t|while)\b/,t=/\b(?!<keyword>)\w+(?:\s*\.\s*\w+)*\b/.source.replace(/<keyword>/g,function(){return e.source});n.languages.cpp=n.languages.extend("c",{"class-name":[{pattern:RegExp(/(\b(?:class|concept|enum|struct|typename)\s+)(?!<keyword>)\w+/.source.replace(/<keyword>/g,function(){return e.source})),lookbehind:!0},/\b[A-Z]\w*(?=\s*::\s*\w+\s*\()/,/\b[A-Z_]\w*(?=\s*::\s*~\w+\s*\()/i,/\b\w+(?=\s*<(?:[^<>]|<(?:[^<>]|<[^<>]*>)*>)*>\s*::\s*\w+\s*\()/],keyword:e,number:{pattern:/(?:\b0b[01']+|\b0x(?:[\da-f']+(?:\.[\da-f']*)?|\.[\da-f']+)(?:p[+-]?[\d']+)?|(?:\b[\d']+(?:\.[\d']*)?|\B\.[\d']+)(?:e[+-]?[\d']+)?)[ful]{0,4}/i,greedy:!0},operator:/>>=?|<<=?|->|--|\+\+|&&|\|\||[?:~]|<=>|[-+*/%&|^!=<>]=?|\b(?:and|and_eq|bitand|bitor|not|not_eq|or|or_eq|xor|xor_eq)\b/,boolean:/\b(?:false|true)\b/}),n.languages.insertBefore("cpp","string",{module:{pattern:RegExp(/(\b(?:import|module)\s+)/.source+"(?:"+/"(?:\\(?:\r\n|[\s\S])|[^"\\\r\n])*"|<[^<>\r\n]*>/.source+"|"+/<mod-name>(?:\s*:\s*<mod-name>)?|:\s*<mod-name>/.source.replace(/<mod-name>/g,function(){return t})+")"),lookbehind:!0,greedy:!0,inside:{string:/^[<"][\s\S]+/,operator:/:/,punctuation:/\./}},"raw-string":{pattern:/R"([^()\\ ]{0,16})\([\s\S]*?\)\1"/,alias:"string",greedy:!0}}),n.languages.insertBefore("cpp","keyword",{"generic-function":{pattern:/\b(?!operator\b)[a-z_]\w*\s*<(?:[^<>]|<[^<>]*>)*>(?=\s*\()/i,inside:{function:/^\w+/,generic:{pattern:/<[\s\S]+/,alias:"class-name",inside:n.languages.cpp}}}}),n.languages.insertBefore("cpp","operator",{"double-colon":{pattern:/::/,alias:"punctuation"}}),n.languages.insertBefore("cpp","class-name",{"base-clause":{pattern:/(\b(?:class|struct)\s+\w+\s*:\s*)[^;{}"'\s]+(?:\s+[^;{}"'\s]+)*(?=\s*[;{])/,lookbehind:!0,greedy:!0,inside:n.languages.extend("cpp",{})}}),n.languages.insertBefore("inside","double-colon",{"class-name":/\b[a-z_]\w*\b(?!\s*::)/i},n.languages.cpp["base-clause"])})(Prism)),Ln}Je();var qn={},Cn;function Ze(){return Cn||(Cn=1,Prism.languages.python={comment:{pattern:/(^|[^\\])#.*/,lookbehind:!0,greedy:!0},"string-interpolation":{pattern:/(?:f|fr|rf)(?:("""|''')[\s\S]*?\1|("|')(?:\\.|(?!\2)[^\\\r\n])*\2)/i,greedy:!0,inside:{interpolation:{pattern:/((?:^|[^{])(?:\{\{)*)\{(?!\{)(?:[^{}]|\{(?!\{)(?:[^{}]|\{(?!\{)(?:[^{}])+\})+\})+\}/,lookbehind:!0,inside:{"format-spec":{pattern:/(:)[^:(){}]+(?=\}$)/,lookbehind:!0},"conversion-option":{pattern:/![sra](?=[:}]$)/,alias:"punctuation"},rest:null}},string:/[\s\S]+/}},"triple-quoted-string":{pattern:/(?:[rub]|br|rb)?("""|''')[\s\S]*?\1/i,greedy:!0,alias:"string"},string:{pattern:/(?:[rub]|br|rb)?("|')(?:\\.|(?!\1)[^\\\r\n])*\1/i,greedy:!0},function:{pattern:/((?:^|\s)def[ \t]+)[a-zA-Z_]\w*(?=\s*\()/g,lookbehind:!0},"class-name":{pattern:/(\bclass\s+)\w+/i,lookbehind:!0},decorator:{pattern:/(^[\t ]*)@\w+(?:\.\w+)*/m,lookbehind:!0,alias:["annotation","punctuation"],inside:{punctuation:/\./}},keyword:/\b(?:_(?=\s*:)|and|as|assert|async|await|break|case|class|continue|def|del|elif|else|except|exec|finally|for|from|global|if|import|in|is|lambda|match|nonlocal|not|or|pass|print|raise|return|try|while|with|yield)\b/,builtin:/\b(?:__import__|abs|all|any|apply|ascii|basestring|bin|bool|buffer|bytearray|bytes|callable|chr|classmethod|cmp|coerce|compile|complex|delattr|dict|dir|divmod|enumerate|eval|execfile|file|filter|float|format|frozenset|getattr|globals|hasattr|hash|help|hex|id|input|int|intern|isinstance|issubclass|iter|len|list|locals|long|map|max|memoryview|min|next|object|oct|open|ord|pow|property|range|raw_input|reduce|reload|repr|reversed|round|set|setattr|slice|sorted|staticmethod|str|sum|super|tuple|type|unichr|unicode|vars|xrange|zip)\b/,boolean:/\b(?:False|None|True)\b/,number:/\b0(?:b(?:_?[01])+|o(?:_?[0-7])+|x(?:_?[a-f0-9])+)\b|(?:\b\d+(?:_\d+)*(?:\.(?:\d+(?:_\d+)*)?)?|\B\.\d+(?:_\d+)*)(?:e[+-]?\d+(?:_\d+)*)?j?(?!\w)/i,operator:/[-+%=]=?|!=|:=|\*\*?=?|\/\/?=?|<[<=>]?|>[=>]?|[&|^~]/,punctuation:/[{}[\];(),.:]/},Prism.languages.python["string-interpolation"].inside.interpolation.inside.rest=Prism.languages.python,Prism.languages.py=Prism.languages.python),qn}Ze();Prism.languages.go=Prism.languages.extend("clike",{string:{pattern:/(^|[^\\])"(?:\\.|[^"\\\r\n])*"|`[^`]*`/,lookbehind:!0,greedy:!0},keyword:/\b(?:break|case|chan|const|continue|default|defer|else|fallthrough|for|func|go(?:to)?|if|import|interface|map|package|range|return|select|struct|switch|type|var)\b/,boolean:/\b(?:_|false|iota|nil|true)\b/,number:[/\b0(?:b[01_]+|o[0-7_]+)i?\b/i,/\b0x(?:[a-f\d_]+(?:\.[a-f\d_]*)?|\.[a-f\d_]+)(?:p[+-]?\d+(?:_\d+)*)?i?(?!\w)/i,/(?:\b\d[\d_]*(?:\.[\d_]*)?|\B\.\d[\d_]*)(?:e[+-]?[\d_]+)?i?(?!\w)/i],operator:/[*\/%^!=]=?|\+[=+]?|-[=-]?|\|[=|]?|&(?:=|&|\^=?)?|>(?:>=?|=)?|<(?:<=?|=|-)?|:=|\.\.\./,builtin:/\b(?:append|bool|byte|cap|close|complex|complex(?:64|128)|copy|delete|error|float(?:32|64)|u?int(?:8|16|32|64)?|imag|len|make|new|panic|print(?:ln)?|real|recover|rune|string|uintptr)\b/});Prism.languages.insertBefore("go","string",{char:{pattern:/'(?:\\.|[^'\\\r\n]){0,10}'/,greedy:!0}});delete Prism.languages.go["class-name"];Prism.languages.javascript=Prism.languages.extend("clike",{"class-name":[Prism.languages.clike["class-name"],{pattern:/(^|[^$\w\xA0-\uFFFF])(?!\s)[_$A-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\.(?:constructor|prototype))/,lookbehind:!0}],keyword:[{pattern:/((?:^|\})\s*)catch\b/,lookbehind:!0},{pattern:/(^|[^.]|\.\.\.\s*)\b(?:as|assert(?=\s*\{)|async(?=\s*(?:function\b|\(|[$\w\xA0-\uFFFF]|$))|await|break|case|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally(?=\s*(?:\{|$))|for|from(?=\s*(?:['"]|$))|function|(?:get|set)(?=\s*(?:[#\[$\w\xA0-\uFFFF]|$))|if|implements|import|in|instanceof|interface|let|new|null|of|package|private|protected|public|return|static|super|switch|this|throw|try|typeof|undefined|var|void|while|with|yield)\b/,lookbehind:!0}],function:/#?(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*(?:\.\s*(?:apply|bind|call)\s*)?\()/,number:{pattern:RegExp(/(^|[^\w$])/.source+"(?:"+(/NaN|Infinity/.source+"|"+/0[bB][01]+(?:_[01]+)*n?/.source+"|"+/0[oO][0-7]+(?:_[0-7]+)*n?/.source+"|"+/0[xX][\dA-Fa-f]+(?:_[\dA-Fa-f]+)*n?/.source+"|"+/\d+(?:_\d+)*n/.source+"|"+/(?:\d+(?:_\d+)*(?:\.(?:\d+(?:_\d+)*)?)?|\.\d+(?:_\d+)*)(?:[Ee][+-]?\d+(?:_\d+)*)?/.source)+")"+/(?![\w$])/.source),lookbehind:!0},operator:/--|\+\+|\*\*=?|=>|&&=?|\|\|=?|[!=]==|<<=?|>>>?=?|[-+*/%&|^!=<>]=?|\.{3}|\?\?=?|\?\.?|[~:]/});Prism.languages.javascript["class-name"][0].pattern=/(\b(?:class|extends|implements|instanceof|interface|new)\s+)[\w.\\]+/;Prism.languages.insertBefore("javascript","keyword",{regex:{pattern:RegExp(/((?:^|[^$\w\xA0-\uFFFF."'\])\s]|\b(?:return|yield))\s*)/.source+/\//.source+"(?:"+/(?:\[(?:[^\]\\\r\n]|\\.)*\]|\\.|[^/\\\[\r\n])+\/[dgimyus]{0,7}/.source+"|"+/(?:\[(?:[^[\]\\\r\n]|\\.|\[(?:[^[\]\\\r\n]|\\.|\[(?:[^[\]\\\r\n]|\\.)*\])*\])*\]|\\.|[^/\\\[\r\n])+\/[dgimyus]{0,7}v[dgimyus]{0,7}/.source+")"+/(?=(?:\s|\/\*(?:[^*]|\*(?!\/))*\*\/)*(?:$|[\r\n,.;:})\]]|\/\/))/.source),lookbehind:!0,greedy:!0,inside:{"regex-source":{pattern:/^(\/)[\s\S]+(?=\/[a-z]*$)/,lookbehind:!0,alias:"language-regex",inside:Prism.languages.regex},"regex-delimiter":/^\/|\/$/,"regex-flags":/^[a-z]+$/}},"function-variable":{pattern:/#?(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*[=:]\s*(?:async\s*)?(?:\bfunction\b|(?:\((?:[^()]|\([^()]*\))*\)|(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*)\s*=>))/,alias:"function"},parameter:[{pattern:/(function(?:\s+(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*)?\s*\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\))/,lookbehind:!0,inside:Prism.languages.javascript},{pattern:/(^|[^$\w\xA0-\uFFFF])(?!\s)[_$a-z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*=>)/i,lookbehind:!0,inside:Prism.languages.javascript},{pattern:/(\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\)\s*=>)/,lookbehind:!0,inside:Prism.languages.javascript},{pattern:/((?:\b|\s|^)(?!(?:as|async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|null|of|package|private|protected|public|return|set|static|super|switch|this|throw|try|typeof|undefined|var|void|while|with|yield)(?![$\w\xA0-\uFFFF]))(?:(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*\s*)\(\s*|\]\s*\(\s*)(?!\s)(?:[^()\s]|\s+(?![\s)])|\([^()]*\))+(?=\s*\)\s*\{)/,lookbehind:!0,inside:Prism.languages.javascript}],constant:/\b[A-Z](?:[A-Z_]|\dx?)*\b/});Prism.languages.insertBefore("javascript","string",{hashbang:{pattern:/^#!.*/,greedy:!0,alias:"comment"},"template-string":{pattern:/`(?:\\[\s\S]|\$\{(?:[^{}]|\{(?:[^{}]|\{[^}]*\})*\})+\}|(?!\$\{)[^\\`])*`/,greedy:!0,inside:{"template-punctuation":{pattern:/^`|`$/,alias:"string"},interpolation:{pattern:/((?:^|[^\\])(?:\\{2})*)\$\{(?:[^{}]|\{(?:[^{}]|\{[^}]*\})*\})+\}/,lookbehind:!0,inside:{"interpolation-punctuation":{pattern:/^\$\{|\}$/,alias:"punctuation"},rest:Prism.languages.javascript}},string:/[\s\S]+/}},"string-property":{pattern:/((?:^|[,{])[ \t]*)(["'])(?:\\(?:\r\n|[\s\S])|(?!\2)[^\\\r\n])*\2(?=\s*:)/m,lookbehind:!0,greedy:!0,alias:"property"}});Prism.languages.insertBefore("javascript","operator",{"literal-property":{pattern:/((?:^|[,{])[ \t]*)(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?=\s*:)/m,lookbehind:!0,alias:"property"}});Prism.languages.markup&&(Prism.languages.markup.tag.addInlined("script","javascript"),Prism.languages.markup.tag.addAttribute(/on(?:abort|blur|change|click|composition(?:end|start|update)|dblclick|error|focus(?:in|out)?|key(?:down|up)|load|mouse(?:down|enter|leave|move|out|over|up)|reset|resize|scroll|select|slotchange|submit|unload|wheel)/.source,"javascript"));Prism.languages.js=Prism.languages.javascript;var Tn={},jn;function Ye(){return jn||(jn=1,(function(n){n.languages.typescript=n.languages.extend("javascript",{"class-name":{pattern:/(\b(?:class|extends|implements|instanceof|interface|new|type)\s+)(?!keyof\b)(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*(?:\s*<(?:[^<>]|<(?:[^<>]|<[^<>]*>)*>)*>)?/,lookbehind:!0,greedy:!0,inside:null},builtin:/\b(?:Array|Function|Promise|any|boolean|console|never|number|string|symbol|unknown)\b/}),n.languages.typescript.keyword.push(/\b(?:abstract|declare|is|keyof|readonly|require)\b/,/\b(?:asserts|infer|interface|module|namespace|type)\b(?=\s*(?:[{_$a-zA-Z\xA0-\uFFFF]|$))/,/\btype\b(?=\s*(?:[\{*]|$))/),delete n.languages.typescript.parameter,delete n.languages.typescript["literal-property"];var e=n.languages.extend("typescript",{});delete e["class-name"],n.languages.typescript["class-name"].inside=e,n.languages.insertBefore("typescript","function",{decorator:{pattern:/@[$\w\xA0-\uFFFF]+/,inside:{at:{pattern:/^@/,alias:"operator"},function:/^[\s\S]+/}},"generic-function":{pattern:/#?(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*\s*<(?:[^<>]|<(?:[^<>]|<[^<>]*>)*>)*>(?=\s*\()/,greedy:!0,inside:{function:/^#?(?!\s)[_$a-zA-Z\xA0-\uFFFF](?:(?!\s)[$\w\xA0-\uFFFF])*/,generic:{pattern:/<[\s\S]+/,alias:"class-name",inside:e}}}}),n.languages.ts=n.languages.typescript})(Prism)),Tn}Ye();var F=Uint8Array,P=Uint16Array,kn=Int32Array,wn=new F([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),xn=new F([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),An=new F([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),$n=function(n,e){for(var t=new P(31),r=0;r<31;++r)t[r]=e+=1<<n[r-1];for(var o=new kn(t[30]),r=1;r<30;++r)for(var s=t[r];s<t[r+1];++s)o[s]=s-t[r]<<5|r;return{b:t,r:o}},Pn=$n(wn,2),Xe=Pn.b,mn=Pn.r;Xe[28]=258,mn[258]=28;var nr=$n(xn,0),Bn=nr.r,vn=new P(32768);for(var L=0;L<32768;++L){var Q=(L&43690)>>1|(L&21845)<<1;Q=(Q&52428)>>2|(Q&13107)<<2,Q=(Q&61680)>>4|(Q&3855)<<4,vn[L]=((Q&65280)>>8|(Q&255)<<8)>>1}var on=(function(n,e,t){for(var r=n.length,o=0,s=new P(e);o<r;++o)n[o]&&++s[n[o]-1];var p=new P(e);for(o=1;o<e;++o)p[o]=p[o-1]+s[o-1]<<1;var c;if(t){c=new P(1<<e);var _=15-e;for(o=0;o<r;++o)if(n[o])for(var w=o<<4|n[o],g=e-n[o],y=p[n[o]-1]++<<g,z=y|(1<<g)-1;y<=z;++y)c[vn[y]>>_]=w}else for(c=new P(r),o=0;o<r;++o)n[o]&&(c[o]=vn[p[n[o]-1]++]>>15-n[o]);return c}),X=new F(288);for(var L=0;L<144;++L)X[L]=8;for(var L=144;L<256;++L)X[L]=9;for(var L=256;L<280;++L)X[L]=7;for(var L=280;L<288;++L)X[L]=8;var dn=new F(32);for(var L=0;L<32;++L)dn[L]=5;var tr=on(X,9,0),er=on(dn,5,0),Gn=function(n){return(n+7)/8|0},Mn=function(n,e,t){return(t==null||t>n.length)&&(t=n.length),new F(n.subarray(e,t))},rr=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],tn=function(n,e,t){var r=new Error(e||rr[n]);if(r.code=n,Error.captureStackTrace&&Error.captureStackTrace(r,tn),!t)throw r;return r},W=function(n,e,t){t<<=e&7;var r=e/8|0;n[r]|=t,n[r+1]|=t>>8},rn=function(n,e,t){t<<=e&7;var r=e/8|0;n[r]|=t,n[r+1]|=t>>8,n[r+2]|=t>>16},gn=function(n,e){for(var t=[],r=0;r<n.length;++r)n[r]&&t.push({s:r,f:n[r]});var o=t.length,s=t.slice();if(o<=1){var p=o&&t[0].s,c=new F(p+1);return c[p]=1,{t:c,l:1}}t.sort(function(u,h){return u.f-h.f}),t.push({s:-1,f:25001});var _=t[0],w=t[1],g=0,y=1,z=2;for(t[0]={s:-1,f:_.f+w.f,l:_,r:w};y!=o-1;)_=t[t[g].f<t[z].f?g++:z++],w=t[g!=y&&t[g].f<t[z].f?g++:z++],t[y++]={s:-1,f:_.f+w.f,l:_,r:w};for(var T=s[0].s,r=1;r<o;++r)s[r].s>T&&(T=s[r].s);var R=new P(T+1),k=yn(t[y-1],R,0);if(k>e){var r=0,b=0,x=k-e,i=1<<x;for(s.sort(function(h,f){return R[f.s]-R[h.s]||h.f-f.f});r<o;++r){var a=s[r].s;if(R[a]>e)b+=i-(1<<k-R[a]),R[a]=e;else break}for(b>>=x;b>0;){var d=s[r].s;R[d]<e?b-=1<<e-R[d]++-1:++r}for(;r>=0&&b;--r){var l=s[r].s;R[l]==e&&(--R[l],++b)}k=e}return{t:new F(R),l:k}},yn=function(n,e,t){return n.s==-1?Math.max(yn(n.l,e,t+1),yn(n.r,e,t+1)):e[n.s]=t},En=function(n){for(var e=n.length;e&&!n[--e];);for(var t=new P(++e),r=0,o=n[0],s=1,p=function(_){t[r++]=_},c=1;c<=e;++c)if(n[c]==o&&c!=e)++s;else{if(!o&&s>2){for(;s>138;s-=138)p(32754);s>2&&(p(s>10?s-11<<5|28690:s-3<<5|12305),s=0)}else if(s>3){for(p(o),--s;s>6;s-=6)p(8304);s>2&&(p(s-3<<5|8208),s=0)}for(;s--;)p(o);s=1,o=n[c]}return{c:t.subarray(0,r),n:e}},an=function(n,e){for(var t=0,r=0;r<e.length;++r)t+=n[r]*e[r];return t},Hn=function(n,e,t){var r=t.length,o=Gn(e+2);n[o]=r,n[o+1]=r>>8,n[o+2]=n[o]^255,n[o+3]=n[o+1]^255;for(var s=0;s<r;++s)n[o+s+4]=t[s];return(o+4+r)*8},Fn=function(n,e,t,r,o,s,p,c,_,w,g){W(e,g++,t),++o[256];for(var y=gn(o,15),z=y.t,T=y.l,R=gn(s,15),k=R.t,b=R.l,x=En(z),i=x.c,a=x.n,d=En(k),l=d.c,u=d.n,h=new P(19),f=0;f<i.length;++f)++h[i[f]&31];for(var f=0;f<l.length;++f)++h[l[f]&31];for(var v=gn(h,7),m=v.t,O=v.l,N=19;N>4&&!m[An[N-1]];--N);var K=w+5<<3,D=an(o,X)+an(s,dn)+p,$=an(o,z)+an(s,k)+p+14+3*N+an(h,m)+2*h[16]+3*h[17]+7*h[18];if(_>=0&&K<=D&&K<=$)return Hn(e,g,n.subarray(_,_+w));var G,C,S,j;if(W(e,g,1+($<D)),g+=2,$<D){G=on(z,T,0),C=z,S=on(k,b,0),j=k;var H=on(m,O,0);W(e,g,a-257),W(e,g+5,u-1),W(e,g+10,N-4),g+=14;for(var f=0;f<N;++f)W(e,g+3*f,m[An[f]]);g+=3*N;for(var I=[i,l],E=0;E<2;++E)for(var V=I[E],f=0;f<V.length;++f){var A=V[f]&31;W(e,g,H[A]),g+=m[A],A>15&&(W(e,g,V[f]>>5&127),g+=V[f]>>12)}}else G=tr,C=X,S=er,j=dn;for(var f=0;f<c;++f){var q=r[f];if(q>255){var A=q>>18&31;rn(e,g,G[A+257]),g+=C[A+257],A>7&&(W(e,g,q>>23&31),g+=wn[A]);var M=q&31;rn(e,g,S[M]),g+=j[M],M>3&&(rn(e,g,q>>5&8191),g+=xn[M])}else rn(e,g,G[q]),g+=C[q]}return rn(e,g,G[256]),g+C[256]},ir=new kn([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),ar=new F(0),or=function(n,e,t,r,o,s){var p=s.z==null?n.length:s.z,c=new F(r+p+5*(1+Math.ceil(p/7e3))+o),_=c.subarray(r,c.length-o),w=s.l,g=(s.r||0)&7,y=s.w||0;if(e){g&&(_[0]=s.r>>3);for(var z=ir[e-1],T=z>>13,R=z&8191,k=(1<<t)-1,b=s.p||new P(32768),x=s.h||new P(k+1),i=Math.ceil(t/3),a=2*i,d=function(hn){return(n[hn]^n[hn+1]<<i^n[hn+2]<<a)&k},l=new kn(25e3),u=new P(288),h=new P(32),f=0,v=0,m=s.i||0,O=0,N=y;m+2<p;++m){var K=d(m),D=m&32767,$=x[K];if(b[D]=$,x[K]=D,y<=m){var G=p-m;if((f>7e3||O>24576)&&(G>423||!w)){g=Fn(n,_,0,l,u,h,v,O,N,m-N,g),O=f=v=0,N=m;for(var C=0;C<286;++C)u[C]=0;for(var C=0;C<30;++C)h[C]=0}var S=2,j=0,H=R,I=D-$&32767;if(G>2&&K==d(m-I))for(var E=Math.min(T,G)-1,V=Math.min(32767,m),A=Math.min(258,G);I<=V&&--H&&D!=$;){if(n[m+S]==n[m+S-I]){for(var q=0;q<A&&n[m+q]==n[m+q-I];++q);if(q>S){if(S=q,j=I,q>E)break;for(var M=Math.min(I,q-2),J=0,C=0;C<M;++C){var Z=m-I+C&32767,sn=b[Z],nn=Z-sn&32767;nn>J&&(J=nn,$=Z)}}}D=$,$=b[D],I+=D-$&32767}if(j){l[O++]=268435456|mn[S]<<18|Bn[j];var Y=mn[S]&31,ln=Bn[j]&31;v+=wn[Y]+xn[ln],++u[257+Y],++h[ln],y=m+S,++f}else l[O++]=n[m],++u[n[m]]}}for(m=Math.max(m,y);m<p;++m)l[O++]=n[m],++u[n[m]];g=Fn(n,_,w,l,u,h,v,O,N,m-N,g),w||(s.r=g&7|_[g/8|0]<<3,g-=7,s.h=x,s.p=b,s.i=m)}else{for(var en=Math.max(p,y+w),m=y;m<en;m+=65535){var pn=m+65535;pn>=p&&(_[g/8|0]=w,pn=p),g=Hn(_,g+1,n.subarray(m,pn))}s.i=p}return Mn(c,0,r+Gn(g)+o)},sr=(function(){for(var n=new Int32Array(256),e=0;e<256;++e){for(var t=e,r=9;--r;)t=(t&1&&-306674912)^t>>>1;n[e]=t}return n})(),lr=function(){var n=-1;return{p:function(e){for(var t=n,r=0;r<e.length;++r)t=sr[t&255^e[r]]^t>>>8;n=t},d:function(){return~n}}},cr=function(n,e,t,r,o){if(!o&&(o={l:1},e.dictionary)){var s=e.dictionary.subarray(-32768),p=new F(s.length+n.length);p.set(s),p.set(n,s.length),n=p,o.w=s.length}return or(n,e.level==null?6:e.level,e.mem==null?o.l?Math.ceil(Math.max(8,Math.min(13,Math.log(n.length)))*1.5):20:12+e.mem,t,r,o)},zn=function(n,e){var t={};for(var r in n)t[r]=n[r];for(var r in e)t[r]=e[r];return t},B=function(n,e,t){for(;t;++e)n[e]=t,t>>>=8},U=function(n,e,t){for(;t;++e)t-=n[e]=t%256,t/=256};function dr(n,e){return cr(n,e||{},0,0)}var Kn=function(n,e,t,r){for(var o in n){var s=n[o],p=e+o,c=r;Array.isArray(s)&&(c=zn(r,s[1]),s=s[0]),ArrayBuffer.isView(s)?t[p]=[s,c]:(t[p+="/"]=[new F(0),c],Kn(s,p,t,r))}},In=typeof TextEncoder<"u"&&new TextEncoder,ur=typeof TextDecoder<"u"&&new TextDecoder,pr=0;try{ur.decode(ar,{stream:!0}),pr=1}catch{}function un(n,e){var t;if(In)return In.encode(n);for(var r=n.length,o=new F(n.length+(n.length>>1)),s=0,p=function(w){o[s++]=w},t=0;t<r;++t){if(s+5>o.length){var c=new F(s+8+(r-t<<1));c.set(o),o=c}var _=n.charCodeAt(t);_<128||e?p(_):_<2048?(p(192|_>>6),p(128|_&63)):_>55295&&_<57344?(_=65536+((_&1023)<<10)|n.charCodeAt(++t)&1023,p(240|_>>18),p(128|_>>12&63),p(128|_>>6&63),p(128|_&63)):(p(224|_>>12),p(128|_>>6&63),p(128|_&63))}return Mn(o,0,s)}var Wn=function(n){var e=0;if(n)for(var t in n){var r=n[t].length;e+=r+4}return e>65535&&tn(9),e},bn=function(n,e,t){return Math.max(n,e,t)>4294967295?t<0?20:28:0},Dn=function(n,e,t,r,o,s,p,c){var _=r.length,w=c&&c.length,g=t.extra,y=t.size;g&&g[1]&&tn(9),B(n,e,p>=0?33639248:67324752),e+=4,p>=0&&(n[e++]=20,n[e++]=t.os),n[e]=20,e+=2,n[e++]=t.flag<<1|(s<0&&8),n[e++]=o&&8,n[e++]=t.compression,n[e++]=t.compression>>8;var z=new Date(t.mtime==null?Date.now():t.mtime),T=z.getFullYear()-1980;if((T<0||T>119)&&tn(10),B(n,e,T<<25|z.getMonth()+1<<21|z.getDate()<<16|z.getHours()<<11|z.getMinutes()<<5|z.getSeconds()>>1),e+=4,s>=0){var R=bn(y,s,p);if(R){var k=new F(R-4);g=zn(g||{},{1:k}),U(k,0,y),U(k,8,s),p>=0&&(U(k,16,p),p=4294967295),y=s=4294967295}B(n,e,t.crc),B(n,e+4,s),B(n,e+8,y)}B(n,e+12,_),B(n,e+14,Wn(g)),e+=16,p>=0&&(B(n,e,w),B(n,e+6,t.attrs),B(n,e+10,p),e+=14),n.set(r,e),e+=_;for(var b in g){var x=g[b],i=x.length;B(n,e,+b),B(n,e+2,i),n.set(x,e+4),e+=4+i}return w&&(n.set(c,e),e+=w),e},hr=function(n,e){return n>65535||e>4294967295?98:22},fr=function(n,e,t,r,o,s){(r>65535||s>4294967295)&&(B(n,e,101075792),n[e+4]=44,n[e+12]=n[e+14]=45,U(n,e+24,r),U(n,e+32,r),U(n,e+40,o),U(n,e+48,s),B(n,e+56,117853008),U(n,e+64,e+t),n[e+72]=1,r=65535,o=s=4294967295,e+=76),B(n,e,101010256),B(n,e+8,r),B(n,e+10,r),B(n,e+12,o),B(n,e+16,s)};function gr(n,e){e||(e={});var t=Object.create(null),r=[];Kn(n,"",t,e);var o=0,s=0;for(var p in t){var c=t[p],_=c[0],w=c[1],g=w.level==0?0:8,y=un(p),z=y.length,T=w.comment,R=T&&un(T),k=R?R.length:0,b=Wn(w.extra);z>65535&&tn(11),k>65535&&tn(15);var x=g?dr(_,w):_,i=x.length,a=lr();a.p(_),r.push(zn(w,{size:_.length,crc:a.d(),c:x,f:y,m:R,u:z!=p.length||R&&T.length!=k,o,compression:g}));var d=30+z+b+bn(_.length,i,-1)+i;s+=d+46+z+b+bn(_.length,i,o)+k,o+=d}for(var l=new F(s+hr(r.length,o)),u=o,h=s-o,f=0;f<r.length;++f){var y=r[f];l.set(y.c,Dn(l,y.o,y,y.f,y.u,y.c.length,-1)),o=Dn(l,o,y,y.f,y.u,y.c.length,y.o,y.m)}return fr(l,o,0,r.length,h,u),l}const _r=Object.assign({"/code/c/a_star.c":Qn,"/code/c/bfs.c":Un,"/code/c/binary_heap.c":Jn,"/code/c/bubble_sort.c":Zn,"/code/c/circular_array.c":Yn,"/code/c/circular_linked_list.c":Xn,"/code/c/dfs.c":nt,"/code/c/dijkstra.c":tt,"/code/c/dynamic_array.c":et,"/code/c/heap_sort.c":rt,"/code/c/huffman.c":it,"/code/c/insertion_sort.c":at,"/code/c/linked_list.c":ot,"/code/c/merge_sort.c":st,"/code/c/queue.c":lt,"/code/c/quick_sort.c":ct,"/code/c/red_black_tree.c":dt,"/code/c/stack.c":ut,"/code/cpp/a_star.cpp":pt,"/code/cpp/bfs.cpp":ht,"/code/cpp/binary_heap.cpp":ft,"/code/cpp/bubble_sort.cpp":gt,"/code/cpp/circular_array.cpp":_t,"/code/cpp/circular_linked_list.cpp":mt,"/code/cpp/dfs.cpp":vt,"/code/cpp/dijkstra.cpp":yt,"/code/cpp/dynamic_array.cpp":bt,"/code/cpp/heap_sort.cpp":kt,"/code/cpp/huffman.cpp":wt,"/code/cpp/insertion_sort.cpp":xt,"/code/cpp/linked_list.cpp":zt,"/code/cpp/merge_sort.cpp":Rt,"/code/cpp/queue.cpp":St,"/code/cpp/quick_sort.cpp":Ot,"/code/cpp/red_black_tree.cpp":Lt,"/code/cpp/stack.cpp":Nt,"/code/go/a_star.go":qt,"/code/go/bfs.go":Ct,"/code/go/binary_heap.go":Tt,"/code/go/bubble_sort.go":jt,"/code/go/circular_array.go":At,"/code/go/circular_linked_list.go":Bt,"/code/go/dfs.go":Et,"/code/go/dijkstra.go":Ft,"/code/go/dynamic_array.go":It,"/code/go/heap_sort.go":Dt,"/code/go/huffman.go":$t,"/code/go/insertion_sort.go":Pt,"/code/go/linked_list.go":Gt,"/code/go/merge_sort.go":Mt,"/code/go/queue.go":Ht,"/code/go/quick_sort.go":Kt,"/code/go/red_black_tree.go":Wt,"/code/go/stack.go":Vt,"/code/javascript/a_star.js":Qt,"/code/javascript/bfs.js":Ut,"/code/javascript/binary_heap.js":Jt,"/code/javascript/bubble_sort.js":Zt,"/code/javascript/circular_array.js":Yt,"/code/javascript/circular_linked_list.js":Xt,"/code/javascript/dfs.js":ne,"/code/javascript/dijkstra.js":te,"/code/javascript/dynamic_array.js":ee,"/code/javascript/heap_sort.js":re,"/code/javascript/huffman.js":ie,"/code/javascript/insertion_sort.js":ae,"/code/javascript/linked_list.js":oe,"/code/javascript/merge_sort.js":se,"/code/javascript/queue.js":le,"/code/javascript/quick_sort.js":ce,"/code/javascript/red_black_tree.js":de,"/code/javascript/stack.js":ue,"/code/python/a_star.py":pe,"/code/python/bfs.py":he,"/code/python/binary_heap.py":fe,"/code/python/bubble_sort.py":ge,"/code/python/circular_array.py":_e,"/code/python/circular_linked_list.py":me,"/code/python/dfs.py":ve,"/code/python/dijkstra.py":ye,"/code/python/dynamic_array.py":be,"/code/python/heap_sort.py":ke,"/code/python/huffman.py":we,"/code/python/insertion_sort.py":xe,"/code/python/linked_list.py":ze,"/code/python/merge_sort.py":Re,"/code/python/queue.py":Se,"/code/python/quick_sort.py":Oe,"/code/python/red_black_tree.py":Le,"/code/python/stack.py":Ne,"/code/typescript/a_star.ts":qe,"/code/typescript/bfs.ts":Ce,"/code/typescript/binary_heap.ts":Te,"/code/typescript/bubble_sort.ts":je,"/code/typescript/circular_array.ts":Ae,"/code/typescript/circular_linked_list.ts":Be,"/code/typescript/dfs.ts":Ee,"/code/typescript/dijkstra.ts":Fe,"/code/typescript/dynamic_array.ts":Ie,"/code/typescript/heap_sort.ts":De,"/code/typescript/huffman.ts":$e,"/code/typescript/insertion_sort.ts":Pe,"/code/typescript/linked_list.ts":Ge,"/code/typescript/merge_sort.ts":Me,"/code/typescript/queue.ts":He,"/code/typescript/quick_sort.ts":Ke,"/code/typescript/red_black_tree.ts":We,"/code/typescript/stack.ts":Ve});function mr(n,e){const t=cn.find(r=>r.id===n);return _r[`/code/${n}/${e}.${t.ext}`]??null}function br(n,e){const t=cn.find(r=>r.id===e);return On.highlight(n,On.languages[t.prism],t.prism)}function vr(n){const e=[`# AlgoViz — ${n.label} implementations`,"","Standalone, dependency-free implementations from https://amthompson42010.github.io/algoviz/.","Each file has a short demo in its main program; every language prints the same output.","","## Run",""];for(const t of Object.keys(_n))e.push(`- **${_n[t]}**: \`${n.run(t)}\``);return n.id==="typescript"&&e.push("","`npx tsx` downloads a small TypeScript runner on first use. Or compile with `tsc` and run the `.js` with Node."),n.id==="go"&&e.push("","Each file is its own `package main`, so run them one at a time with `go run <file>.go` (requires Go 1.21+)."),e.join(`
`)+`
`}function kr(n){const e=n==="all"?cn:cn.filter(r=>r.id===n),t={};for(const r of e){const o={};for(const s of Object.keys(_n)){const p=mr(r.id,s);p!==null&&(o[`${s}.${r.ext}`]=un(p))}o["README.md"]=un(vr(r)),t[`algoviz-${r.id}`]=o}return gr(n==="all"?{"algoviz-source":t}:t,{level:6})}export{kr as buildZip,mr as getSource,br as highlight};
