from typing import Literal
from langgraph.graph import StateGraph, START, END
from lib.langgraph.state import PRDState
from lib.langgraph.nodes.identity import identity_node
from lib.langgraph.nodes.features import features_node
from lib.langgraph.nodes.architecture import architecture_node
from lib.langgraph.nodes.tech_stack import tech_stack_node
from lib.langgraph.nodes.generate_prd import generate_prd_node

# Create the state graph
workflow = StateGraph(PRDState)

# Add nodes
workflow.add_node("identity", identity_node)
workflow.add_node("features", features_node)
workflow.add_node("architecture", architecture_node)
workflow.add_node("tech_stack", tech_stack_node)
workflow.add_node("generate_prd", generate_prd_node)

# Add edges to create linear flow
workflow.add_edge(START, "identity")
workflow.add_edge("identity", "features")
workflow.add_edge("features", "architecture")
workflow.add_edge("architecture", "tech_stack")
workflow.add_edge("tech_stack", "generate_prd")
workflow.add_edge("generate_prd", END)

# Compile the graph
app = workflow.compile()

# For testing
if __name__ == "__main__":
    print("Graph compiled successfully!")
    print(f"Graph nodes: {list(app.nodes.keys())}")
